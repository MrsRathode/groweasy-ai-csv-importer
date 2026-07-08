function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadAsJson(records, filename = "groweasy-crm-import.json") {
  triggerDownload(JSON.stringify(records, null, 2), filename, "application/json");
}

export function downloadAsCsv(records, columns, filename = "groweasy-crm-import.csv") {
  const header = columns.map(csvEscape).join(",");
  const rows = records.map((record) => columns.map((col) => csvEscape(record[col])).join(","));
  const csv = [header, ...rows].join("\n");
  triggerDownload(csv, filename, "text/csv");
}
