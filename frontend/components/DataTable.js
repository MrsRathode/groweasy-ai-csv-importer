"use client";

export default function DataTable({ columns, rows, maxHeight = "60vh", emptyLabel = "No rows" }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="rounded-xl border border-ink-700 bg-ink-900/50 p-10 text-center text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div
      className="overflow-auto rounded-xl border border-ink-700 bg-ink-900/40"
      style={{ maxHeight }}
    >
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                className="sticky-th whitespace-nowrap border-b border-ink-700 bg-ink-800 px-4 py-3 font-display text-xs uppercase tracking-wide text-amber-400"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="odd:bg-ink-900/30 hover:bg-ink-800/60">
              {columns.map((col) => (
                <td key={col} className="whitespace-nowrap border-b border-ink-800 px-4 py-2.5 text-slate-300">
                  {String(row[col] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
