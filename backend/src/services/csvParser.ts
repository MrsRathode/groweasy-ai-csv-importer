import { parse } from "csv-parse/sync";
import type { RawRow } from "../types.js";

/**
 * Parses a raw CSV string into an array of plain objects, keyed by whatever
 * headers the source file actually has. We deliberately never assume fixed
 * column names here - that mapping problem belongs to the AI extraction step.
 */
export function parseCsvToRecords(csvContent: string): RawRow[] {
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true, // tolerate ragged rows from messy exports
    bom: true,
  }) as RawRow[];

  return records;
}

export function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
