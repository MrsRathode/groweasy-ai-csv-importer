import { Router, type Request, type Response } from "express";
import multer from "multer";
import { parseCsvToRecords } from "../services/csvParser.js";
import { extractRecords } from "../services/aiExtractor.js";
import { GeminiProvider } from "../services/geminiClient.js";
import type { ImportApiResponse, RawRow } from "../types.js";

const router = Router();

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_ROWS = Number(process.env.MAX_ROWS_PER_IMPORT) || 5000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.toLowerCase().endsWith(".csv");
    if (!isCsv) return cb(new Error("Only CSV files are accepted"));
    cb(null, true);
  },
});

function errorResponse(res: Response, status: number, code: string, message: string) {
  return res.status(status).json({ error: { code, message } });
}

async function runImport(rows: RawRow[], res: Response) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return errorResponse(res, 500, "MISSING_API_KEY", "Server is missing GEMINI_API_KEY configuration.");
  }

  const provider = new GeminiProvider(apiKey);
  const { imported, skipped, failedBatches } = await extractRecords(provider, rows, {
    batchSize: Number(process.env.AI_BATCH_SIZE) || 25,
    concurrency: Number(process.env.AI_CONCURRENCY) || 5,
  });

  const payload: ImportApiResponse = {
    totalRows: rows.length,
    totalImported: imported.length,
    totalSkipped: skipped.length,
    imported,
    skipped,
    failedBatches,
  };
  return res.json(payload);
}

// POST /api/import — multipart/form-data with a "file" field.
// Parses the CSV, sends rows to the AI in concurrency-limited batches,
// and returns the structured CRM result.
router.post("/import", upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return errorResponse(res, 400, "NO_FILE", "No file uploaded. Field name must be 'file'.");
    }

    const csvContent = req.file.buffer.toString("utf-8");

    let rows: RawRow[];
    try {
      rows = parseCsvToRecords(csvContent);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown parse error";
      return errorResponse(res, 400, "INVALID_CSV", `Could not parse CSV: ${message}`);
    }

    if (rows.length === 0) {
      return errorResponse(res, 400, "EMPTY_CSV", "CSV file has no data rows.");
    }

    if (rows.length > MAX_ROWS) {
      return errorResponse(
        res,
        413,
        "TOO_MANY_ROWS",
        `This CSV has ${rows.length} rows, which exceeds the ${MAX_ROWS}-row limit per import. Split it into smaller files.`
      );
    }

    await runImport(rows, res);
  } catch (err) {
    console.error("Import failed:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return errorResponse(res, 500, "IMPORT_FAILED", message);
  }
});

// POST /api/retry-rows — JSON body: { rows: RawRow[] }
// Re-runs extraction for a specific set of rows (e.g. rows from batches
// that failed on the first pass). The frontend already has these rows
// from the original response's `skipped` list.
router.post("/retry-rows", async (req: Request, res: Response) => {
  try {
    const rows = req.body?.rows;
    if (!Array.isArray(rows) || rows.length === 0) {
      return errorResponse(res, 400, "INVALID_BODY", "Request body must include a non-empty 'rows' array.");
    }
    if (rows.length > MAX_ROWS) {
      return errorResponse(res, 413, "TOO_MANY_ROWS", `Cannot retry more than ${MAX_ROWS} rows at once.`);
    }

    await runImport(rows as RawRow[], res);
  } catch (err) {
    console.error("Retry failed:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return errorResponse(res, 500, "RETRY_FAILED", message);
  }
});

export default router;
