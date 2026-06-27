"use client";

// Renders a report table and a working "Download CSV" button (client-side blob).
export default function ReportView({
  columns,
  rows,
  numericFrom = 1,
  filename,
}: {
  columns: string[];
  rows: (string | number)[][];
  numericFrom?: number; // column index where right-aligned numbers start
  filename: string;
}) {
  function downloadCsv() {
    const esc = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [columns, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <span className="text-sm font-semibold text-ink-700">
          Showing {rows.length} {rows.length === 1 ? "row" : "rows"}
        </span>
        <button onClick={downloadCsv} className="btn-ghost px-3 py-1.5 text-xs">
          ⬇ Download CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-100">
              {columns.map((c, i) => (
                <th key={c} className={`th ${i >= numericFrom ? "text-right" : ""}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                {r.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`td ${ci >= numericFrom ? "text-right" : ""} ${
                      ci === 0 ? "font-semibold" : ""
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
