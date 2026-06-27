import Link from "next/link";
import { prisma } from "@/lib/db";
import { shortDate, fullDate, STATUS_META } from "@/lib/format";
import NewPayRunForm from "@/components/NewPayRunForm";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "paid", label: "Paid" },
  { key: "archived", label: "Archived" },
  { key: "failed", label: "Failed" },
];

function inBucket(status: string, bucket: string) {
  if (bucket === "paid") return status === "PAID";
  if (bucket === "archived") return status === "ARCHIVED";
  if (bucket === "failed") return status === "FAILED";
  return !["PAID", "ARCHIVED"].includes(status);
}

export default async function PayrollOverview({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status ?? "upcoming";

  const runs = await prisma.payRun.findMany({
    orderBy: { payDate: "desc" },
    include: { payStubs: true },
  });

  const blockedRuns = runs.filter(
    (r) =>
      !["PAID", "ARCHIVED"].includes(r.status) &&
      r.payStubs.some((s) => !s.included)
  );
  const visible = runs.filter((r) => inBucket(r.status, status));

  return (
    <div className="px-8 py-6">
      <div className="mb-6 flex items-center justify-end gap-2">
        <NewPayRunForm />
        <Link href="/payroll/off-cycle" className="btn-ghost">
          Create an off-cycle pay run
        </Link>
      </div>

      {blockedRuns.length > 0 && (
        <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <div>
            <div className="flex items-center gap-2 font-bold text-rose-800">
              ⚠ Action Required
            </div>
            <p className="mt-1 text-sm text-rose-700">
              We are unable to auto-approve{" "}
              <strong>{blockedRuns[0].label}</strong> payroll as some of your
              employees are missing key information needed to run payroll.
            </p>
          </div>
          <Link
            href={`/payroll/${blockedRuns[0].id}/run`}
            className="btn bg-rose-600 text-white hover:bg-rose-700"
          >
            View all issues
          </Link>
        </div>
      )}

      <div className="mb-4 flex gap-1">
        {STATUS_TABS.map((s) => (
          <Link
            key={s.key}
            href={`/payroll?status=${s.key}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              s.key === status ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-slate-100"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-ink-700">
          {STATUS_TABS.find((s) => s.key === status)?.label} · Showing {visible.length}
        </div>
        {visible.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-ink-500">
            No pay runs here.
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="th">Pay Run</th>
                <th className="th">Pay Date</th>
                <th className="th">Approve by</th>
                <th className="th">Status</th>
                <th className="th">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const meta = STATUS_META[r.status];
                const done = ["PAID", "APPROVED"].includes(r.status);
                return (
                  <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="td">
                      <Link href={`/payroll/${r.id}`} className="font-semibold text-brand-600">
                        {r.label}
                      </Link>
                      <div className="text-xs text-ink-500">
                        {r.scheduleType} pay schedule
                      </div>
                    </td>
                    <td className="td">{shortDate(r.payDate)}</td>
                    <td className="td">
                      {fullDate(r.approveBy)}
                      <div className="text-xs text-ink-500">2:30 PM PST</div>
                    </td>
                    <td className="td">
                      <span className={`badge ${meta.classes}`}>{meta.label}</span>
                    </td>
                    <td className="td">
                      {done ? (
                        <Link href={`/payroll/${r.id}`} className="font-semibold text-brand-600">
                          View →
                        </Link>
                      ) : (
                        <Link
                          href={`/payroll/${r.id}/run`}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          Run payroll
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
