const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

async function parseJsonOrThrow(res) {
  const data = await res.json();
  if (!res.ok) {
    // Backend returns { error: { code, message } } (or a legacy { error: string } shape)
    const message = typeof data?.error === "string" ? data.error : data?.error?.message;
    throw new Error(message || "Request failed");
  }
  return data;
}

export async function importCsv(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/import`, {
    method: "POST",
    body: formData,
  });
  return parseJsonOrThrow(res);
}

/**
 * Re-runs extraction for a specific set of raw rows - used to retry batches
 * that failed on the first pass without re-uploading the whole file.
 */
export async function retryRows(rows) {
  const res = await fetch(`${API_BASE}/api/retry-rows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows }),
  });
  return parseJsonOrThrow(res);
}
