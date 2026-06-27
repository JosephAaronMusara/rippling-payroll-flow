"use client";

// Generates a text document on the fly and downloads it (demo pay stubs / forms).
export default function DocDownload({
  filename,
  content,
  label = "Download",
}: {
  filename: string;
  content: string;
  label?: string;
}) {
  function download() {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <button onClick={download} className="text-xs font-semibold text-brand-600 hover:underline">
      ⬇ {label}
    </button>
  );
}
