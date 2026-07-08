export interface CrmRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

/** Raw row as parsed from an arbitrary source CSV - shape is unknown by definition. */
export type RawRow = Record<string, string | undefined>;

export interface SkippedRecord {
  reason: string;
  raw: RawRow | null;
}

export interface FailedBatch {
  batchIndex: number;
  size: number;
  error: string;
}

export interface ExtractionResult {
  imported: CrmRecord[];
  skipped: SkippedRecord[];
  failedBatches: FailedBatch[];
}

export interface ImportApiResponse {
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
  failedBatches: FailedBatch[];
}

/** A raw row extracted by the model, indexed back to its source position for reconciliation. */
export interface ModelExtractedRecord extends Partial<CrmRecord> {
  source_row_index: number;
  [key: string]: unknown;
}
