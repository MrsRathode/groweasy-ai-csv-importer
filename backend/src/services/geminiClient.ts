import { SYSTEM_INSTRUCTIONS, buildUserPrompt } from "./promptBuilder.js";
import type { ModelExtractedRecord, RawRow } from "../types.js";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 30_000;

export interface AIProvider {
  extractBatch(batchRows: RawRow[], startIndex: number): Promise<ModelExtractedRecord[]>;
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

export class GeminiProvider implements AIProvider {
  constructor(private readonly apiKey: string) {}

  async extractBatch(batchRows: RawRow[], startIndex: number): Promise<ModelExtractedRecord[]> {
    const body = {
      system_instruction: { parts: [{ text: SYSTEM_INSTRUCTIONS }] },
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(batchRows, startIndex) }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
      },
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let res: Response;
    try {
      res = await fetch(`${GEMINI_URL}?key=${this.apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
  console.error("Gemini Fetch Error:", err);

  if (err instanceof Error && err.name === "AbortError") {
    throw new Error(`Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms`);
  }

  throw err;
} finally {
      clearTimeout(timeout);
    }

  if (!res.ok) {
  const errText = await res.text();

  console.error("========== GEMINI ERROR ==========");
  console.error("Status:", res.status);
  console.error("Response:", errText);
  console.error("==================================");

  throw new Error(`Gemini API error ${res.status}: ${errText}`);
}
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Gemini returned no text content (likely truncated by maxOutputTokens - try a smaller batch size)");
    }

    const cleaned = stripJsonFences(text);
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new Error("Gemini response was not valid JSON");
    }
    if (!Array.isArray(parsed)) {
      throw new Error("Gemini response was not a JSON array");
    }
    return parsed as ModelExtractedRecord[];
  }
}
