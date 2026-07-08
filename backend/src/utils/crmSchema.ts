import type { CrmRecord } from "../types.js";

export const CRM_FIELDS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
] as const;

export const ALLOWED_CRM_STATUS = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
] as const;

export type CrmStatus = (typeof ALLOWED_CRM_STATUS)[number];

export const ALLOWED_DATA_SOURCE = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
] as const;

export type DataSource = (typeof ALLOWED_DATA_SOURCE)[number];

/** A record is only valid CRM input if it has at least one contact method. */
export function hasContactInfo(record: Pick<CrmRecord, "email" | "mobile_without_country_code">): boolean {
  const email = (record.email || "").trim();
  const mobile = (record.mobile_without_country_code || "").trim();
  return email.length > 0 || mobile.length > 0;
}

/**
 * This was the enum-validation gap from the previous review: the model was told
 * about these enums in the prompt but nothing enforced them server-side, so a
 * hallucinated status/source value would have passed straight through to the
 * API response. This is now the single source of truth for that check.
 */
export function coerceCrmStatus(value: unknown): CrmStatus | "" {
  const normalized = typeof value === "string" ? value.trim() : "";
  return (ALLOWED_CRM_STATUS as readonly string[]).includes(normalized) ? (normalized as CrmStatus) : "";
}

export function coerceDataSource(value: unknown): DataSource | "" {
  const normalized = typeof value === "string" ? value.trim() : "";
  return (ALLOWED_DATA_SOURCE as readonly string[]).includes(normalized) ? (normalized as DataSource) : "";
}

/** Normalizes a loosely-typed model response into a well-formed CrmRecord. */
export function normalizeRecord(raw: Record<string, unknown>): CrmRecord {
  const record: Record<string, string> = {};
  for (const field of CRM_FIELDS) {
    const value = raw?.[field];
    record[field] = typeof value === "string" ? value.trim() : "";
  }
  record.crm_status = coerceCrmStatus(record.crm_status);
  record.data_source = coerceDataSource(record.data_source);
  return record as unknown as CrmRecord;
}
