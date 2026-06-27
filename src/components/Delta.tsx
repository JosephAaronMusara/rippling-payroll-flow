import { money } from "@/lib/format";

/**
 * Shows how a figure changed vs the previous pay run: ▲/▼, the dollar change,
 * and (optionally) the percentage. Direction only — green = up, red = down.
 */
export function DeltaTag({
  current,
  previous,
  withPercent = false,
}: {
  current: number;
  previous: number | undefined | null;
  withPercent?: boolean;
}) {
  if (previous === undefined || previous === null) {
    return <span className="text-xs font-medium text-ink-400">New this run</span>;
  }
  const diff = current - previous;
  if (Math.abs(diff) < 0.01) {
    return <span className="text-xs font-medium text-ink-400">No change</span>;
  }
  const up = diff > 0;
  const pct = previous !== 0 ? (diff / previous) * 100 : null;
  return (
    <span className={`text-xs font-semibold ${up ? "text-emerald-600" : "text-rose-500"}`}>
      {up ? "▲" : "▼"} {money(Math.abs(diff))}
      {withPercent && pct !== null ? ` (${Math.abs(pct).toFixed(1)}%)` : ""}
    </span>
  );
}
