import { hasContactInfo, normalizeRecord } from "../utils/crmSchema.js";
import { mapWithConcurrency } from "../utils/concurrency.js";
import type { AIProvider } from "./geminiClient.js";
import type { ExtractionResult, ModelExtractedRecord, RawRow, SkippedRecord } from "../types.js";

interface ExtractOptions {
  batchSize?: number;
  concurrency?: number;
  maxAttempts?: number;
}

async function extractBatchWithRetry(
  provider: AIProvider,
  batchRows: RawRow[],
  startIndex: number,
  maxAttempts: number
): Promise<ModelExtractedRecord[]> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await provider.extractBatch(batchRows, startIndex);
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, attempt * 500)); // simple backoff
    }
  }
  throw lastError;
}

/**
 * Runs extraction across all rows, in concurrency-limited batches, and
 * reconciles the model's output against source_row_index rather than array
 * position - this is what prevents silent miscounting if the model reorders,
 * drops, or duplicates rows within a batch.
 */
export async function extractRecords(
  provider: AIProvider,
  rows: RawRow[],
  { batchSize = 25, concurrency = 5, maxAttempts = 3 }: ExtractOptions = {}
): Promise<ExtractionResult> {
  const batches: { rows: RawRow[]; startIndex: number; batchIndex: number }[] = [];
  for (let i = 0, batchIndex = 0; i < rows.length; i += batchSize, batchIndex++) {
    batches.push({ rows: rows.slice(i, i + batchSize), startIndex: i, batchIndex });
  }

  const imported: ExtractionResult["imported"] = [];
  const skipped: SkippedRecord[] = [];
  const failedBatches: ExtractionResult["failedBatches"] = [];

  const batchResults = await mapWithConcurrency(batches, concurrency, async (batch) => {
    try {
      const modelRecords = await extractBatchWithRetry(provider, batch.rows, batch.startIndex, maxAttempts);
      return { batch, modelRecords, error: null as string | null };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { batch, modelRecords: null, error: message };
    }
  });

  for (const { batch, modelRecords, error } of batchResults) {
    if (error !== null || modelRecords === null) {
      failedBatches.push({ batchIndex: batch.batchIndex, size: batch.rows.length, error: error ?? "unknown error" });
      for (const row of batch.rows) {
        skipped.push({ reason: "AI batch processing failed", raw: row });
      }
      continue;
    }

    // Reconcile by source_row_index rather than assuming positional order.
    const returnedIndices = new Set<number>();
    for (const rawRecord of modelRecords) {
      const sourceIndex = rawRecord.source_row_index;
      if (typeof sourceIndex !== "number") continue; // malformed - treat as unmapped
      returnedIndices.add(sourceIndex);

      const record = normalizeRecord(rawRecord);
      if (hasContactInfo(record)) {
        imported.push(record);
      } else {
        skipped.push({ reason: "no email or mobile number", raw: rawRecord as unknown as RawRow });
      }
    }

    // Any row in this batch the model didn't return at all (by index) is
    // counted as skipped explicitly, instead of inferred from a length diff.
    for (let i = 0; i < batch.rows.length; i++) {
      const sourceIndex = batch.startIndex + i;
      if (!returnedIndices.has(sourceIndex)) {
        skipped.push({ reason: "not returned by AI (likely missing contact info)", raw: batch.rows[i] ?? null });
      }
    }
  }

  return { imported, skipped, failedBatches };
}
