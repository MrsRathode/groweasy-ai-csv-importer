import { CRM_FIELDS, ALLOWED_CRM_STATUS, ALLOWED_DATA_SOURCE } from "../utils/crmSchema.js";
import type { RawRow } from "../types.js";

export const SYSTEM_INSTRUCTIONS = `You are a data-mapping engine for GrowEasy CRM.

You will receive a JSON array of raw lead rows exported from arbitrary sources
(Facebook Lead Ads, Google Ads, Excel sheets, real-estate CRMs, sales reports,
manually built spreadsheets, etc). Column names, order, and structure are NOT
fixed and vary between files. Some rows may have missing, ambiguous, or oddly
labeled columns - use your best judgement about what a column represents from
its name AND its values, but never invent data that isn't implied by the row.

Each input row is an object with a "source_row_index" (its position in the
original file, 0-based) plus its raw columns. Preserve that index in your output
so the caller can reconcile results back to the source rows precisely - do not
renumber, skip silently, or reorder.

For every row that has AT LEAST one of (email, mobile number) somewhere in its
data, return one JSON object with exactly these keys:

- source_row_index (must match the input row's source_row_index, unchanged)
${CRM_FIELDS.map((f) => `- ${f}`).join("\n")}

Use "" for any CRM field you cannot confidently determine - never guess or
fabricate a value just to fill a field.

For rows that have NEITHER an email nor a mobile number anywhere in their data,
omit them from the output entirely (the caller treats a missing index as skipped).

Rules you MUST follow exactly:

1. crm_status must be one of: ${ALLOWED_CRM_STATUS.join(", ")}. If the source
   doesn't map cleanly and confidently to one of these, leave it "" - do not
   pick the closest option, an empty value is correct when unsure.

2. data_source must be one of: ${ALLOWED_DATA_SOURCE.join(", ")}. Same rule:
   leave it "" rather than guessing.

3. created_at must be a value parseable by JavaScript's new Date(...) call
   (e.g. "2026-05-13 14:20:48" or an ISO 8601 string). If a date is genuinely
   ambiguous (e.g. "03/04/2026" could be 3 April or 4 March), assume DD/MM/YYYY
   format, since GrowEasy's source data is predominantly Indian. If no date is
   present at all, leave it "".

4. crm_note is a catch-all for: remarks, follow-up notes, additional comments,
   and any extra phone numbers or email addresses beyond the primary one.

5. If a row has multiple emails, use the first as "email" and append the rest
   into crm_note (e.g. "Additional email: x@y.com"). Same rule for multiple
   mobile numbers, appended into "mobile_without_country_code"'s overflow via
   crm_note (e.g. "Additional mobile: 9911223344").

6. Never output raw newlines inside any field value - if you must represent a
   line break, use the literal two characters backslash-n.

7. Do not fabricate a crm_status, data_source, city, state, or country just
   because the schema has a slot for it. Confidence matters more than completeness.

Return ONLY a JSON array of objects. No markdown fences, no commentary.`;

// Two few-shot examples: one clean row, one deliberately messy/ambiguous row.
// The messy example matters more for real-world accuracy - most production
// CSVs look closer to the second example than the first.
const FEW_SHOT_EXAMPLES = {
  input: [
    {
      source_row_index: 0,
      "Full Name": "Amit Verma",
      Contact: "9988776655 / 9911223344",
      "Email Address": "amit.verma@mail.com, amitv2@mail.com",
      "Project Interested": "Meridian Tower - Ready to move",
      Remarks: "Wants a 3BHK, will visit site next week",
      Date: "13/05/2026",
    },
    {
      source_row_index: 1,
      Name: "S. Iyer",
      "Phone2": "9000011122",
      "Alt Contact": "",
      Owner: "priya@groweasy.ai",
      Notes: "Called twice, no answer",
      "Lead Date (DD/MM/YYYY)": "not sure / early May",
      Status: "tried calling, unreachable",
    },
  ],
  output: [
    {
      source_row_index: 0,
      created_at: "2026-05-13",
      name: "Amit Verma",
      email: "amit.verma@mail.com",
      country_code: "+91",
      mobile_without_country_code: "9988776655",
      company: "",
      city: "",
      state: "",
      country: "India",
      lead_owner: "",
      crm_status: "",
      crm_note:
        "Wants a 3BHK, will visit site next week. Additional email: amitv2@mail.com. Additional mobile: 9911223344",
      data_source: "meridian_tower",
      possession_time: "Ready to move",
      description: "",
    },
    {
      source_row_index: 1,
      created_at: "",
      name: "S. Iyer",
      email: "",
      country_code: "+91",
      mobile_without_country_code: "9000011122",
      company: "",
      city: "",
      state: "",
      country: "",
      lead_owner: "priya@groweasy.ai",
      crm_status: "DID_NOT_CONNECT",
      crm_note: "Called twice, no answer",
      data_source: "",
      possession_time: "",
      description: "",
    },
  ],
};

export function buildUserPrompt(batchRows: RawRow[], startIndex: number): string {
  const indexedRows = batchRows.map((row, i) => ({
    source_row_index: startIndex + i,
    ...row,
  }));

  return [
    "Reference examples only (do not include these in your output):",
    `Input: ${JSON.stringify(FEW_SHOT_EXAMPLES.input)}`,
    `Output: ${JSON.stringify(FEW_SHOT_EXAMPLES.output)}`,
    "",
    "The second example is deliberately messy: an ambiguous date, a column",
    "named 'Phone2' with no primary phone column, and a free-text status",
    "instead of an enum value. Notice it still maps confidently where it can",
    "(mobile, crm_status via reasonable inference) and leaves fields blank",
    "rather than guessing (created_at, email, data_source).",
    "",
    "Now map the following real rows the same way. Return a JSON array with",
    "one object per row that has usable contact info, preserving source_row_index:",
    JSON.stringify(indexedRows),
  ].join("\n");
}
