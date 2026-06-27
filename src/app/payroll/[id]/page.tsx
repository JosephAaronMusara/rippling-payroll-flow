import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { money, shortDate, STATUS_META, initials } from "@/lib/format";
import FlowSteps from "@/components/FlowSteps";
import PayRunActions from "@/components/PayRunActions";
import { DeltaTag } from "@/components/Delta";

export const dynamic = "force-dynamic";

// Roll a run's included stubs up into the headline figures.
function totals(stubs: { grossPay: number; federalTax: number; stateTax: number; socialSecurity: number; medicare: number; employerSocialSecurity: number; employerMedicare: number; employerFuta: number; employerSuta: number; retirement401k: number; netPay: number; included: boolean }[]) {
  return stubs
    .filter((p) => p.included)
    .reduce(
      (a, p) => ({
        gross: a.gross + p.grossPay,
        empTax: a.empTax + p.federalTax + p.stateTax + p.socialSecurity + p.medicare,
        erTax: a.erTax + p.employerSocialSecurity + p.employerMedicare + p.employerFuta + p.employerSuta,
        deductions: a.deductions + p.retirement401k,
        net: a.net + p.netPay,
      }),
      { gross: 0, empTax: 0, erTax: 0, deductions: 0, net: 0 }
    );
}

export default async function PayRunDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const payRun = await prisma.payRun.findUnique({
    where: { id: params.id },
    include: {
      payStubs: { include: { employee: true }, orderBy: { netPay: "desc" } },
    },
  });
  if (!payRun) notFound();

  // The previous payroll = the most recent run that paid out before this one.
  const previous = await prisma.payRun.findFirst({
    where: { id: { not: payRun.id }, payDate: { lt: payRun.payDate } },
    orderBy: { payDate: "desc" },
    include: { payStubs: true },
  });

  const paid = payRun.payStubs.filter((p) => p.included);
  const excluded = payRun.payStubs.filter((p) => !p.included);

  const t = totals(payRun.payStubs);
  const prev = previous ? totals(previous.payStubs) : null;
  // Per-employee net pay from the previous run, for the row-level delta.
  const prevNet = new Map<string, number>();
  for (const s of previous?.payStubs ?? []) {
    if (s.included) prevNet.set(s.employeeId, s.netPay);
  }

  const meta = STATUS_META[payRun.status];

  return (
    <div className="px-8 py-6">
      <Link href="/payroll" className="mb-4 inline-block text-sm font-semibold text-brand-600">
        ← All pay runs
      </Link>

      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{payRun.label}</h1>
          <p className="mt-1 text-sm text-ink-500">
            Pay date {shortDate(payRun.payDate)} · {paid.length} paid
            {excluded.length > 0 && ` · ${excluded.length} excluded`}
          </p>
        </div>
        <span className={`badge ${meta.classes}`}>{meta.label}</span>
      </div>

      <div className="card flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <FlowSteps status={payRun.status} />
        <PayRunActions payRunId={payRun.id} status={payRun.status} />
      </div>

      {prev && previous && (
        <div className="mt-6 text-sm font-semibold text-ink-600">
          Compared to previous payroll:{" "}
          <span className="text-ink-900">{previous.label}</span>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
        <Summary label="Gross pay" current={t.gross} prev={prev?.gross} />
        <Summary label="Employee taxes" current={t.empTax} prev={prev?.empTax} />
        <Summary label="Employer taxes" current={t.erTax} prev={prev?.erTax} />
        <Summary label="401(k)" current={t.deductions} prev={prev?.deductions} />
        <Summary label="Net (take-home)" current={t.net} prev={prev?.net} highlight />
      </div>

      <div className="mt-6 card overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Employee</th>
              <th className="th text-right">Gross</th>
              <th className="th text-right">Fed</th>
              <th className="th text-right">State</th>
              <th className="th text-right">FICA</th>
              <th className="th text-right">Employer tax</th>
              <th className="th text-right">401(k)</th>
              <th className="th text-right">Net pay</th>
              <th className="th text-right">vs previous</th>
            </tr>
          </thead>
          <tbody>
            {payRun.payStubs.map((p) => (
              <tr
                key={p.id}
                className={`border-b border-slate-50 last:border-0 ${
                  p.included ? "hover:bg-slate-50" : "bg-slate-50/60 opacity-60"
                }`}
              >
                <td className="td">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                      {initials(p.employee.firstName, p.employee.lastName)}
                    </div>
                    <div>
                      <Link
                        href={`/employees/${p.employee.id}`}
                        className="font-semibold hover:text-brand-600"
                      >
                        {p.employee.firstName} {p.employee.lastName}
                      </Link>
                      <div className="text-xs text-ink-500">
                        {p.included
                          ? p.employee.payType === "HOURLY"
                            ? `${p.hoursWorked} hrs · ${p.employee.state}`
                            : `${p.employee.payType} · ${p.employee.state}`
                          : "Excluded — missing info"}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="td text-right">{money(p.grossPay)}</td>
                <td className="td text-right text-ink-500">{money(p.federalTax)}</td>
                <td className="td text-right text-ink-500">{money(p.stateTax)}</td>
                <td className="td text-right text-ink-500">
                  {money(p.socialSecurity + p.medicare)}
                </td>
                <td className="td text-right text-ink-500">
                  {money(
                    p.employerSocialSecurity +
                      p.employerMedicare +
                      p.employerFuta +
                      p.employerSuta
                  )}
                </td>
                <td className="td text-right text-ink-500">{money(p.retirement401k)}</td>
                <td className="td text-right font-bold">{money(p.netPay)}</td>
                <td className="td text-right">
                  {p.included ? (
                    <DeltaTag current={p.netPay} previous={prevNet.get(p.employeeId)} withPercent />
                  ) : (
                    <span className="text-xs text-ink-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold">
              <td className="td">Totals (paid)</td>
              <td className="td text-right">{money(t.gross)}</td>
              <td className="td text-right" colSpan={3}>
                {money(t.empTax)} employee
              </td>
              <td className="td text-right">{money(t.erTax)}</td>
              <td className="td text-right">{money(t.deductions)}</td>
              <td className="td text-right text-emerald-700">{money(t.net)}</td>
              <td className="td text-right">
                {prev ? <DeltaTag current={t.net} previous={prev.net} withPercent /> : "—"}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Summary({
  label,
  current,
  prev,
  highlight,
}: {
  label: string;
  current: number;
  prev?: number;
  highlight?: boolean;
}) {
  return (
    <div className={`card p-4 ${highlight ? "border-emerald-200 bg-emerald-50" : ""}`}>
      <div className="text-xs font-medium text-ink-500">{label}</div>
      <div
        className={`mt-1 text-lg font-extrabold tracking-tight ${
          highlight ? "text-emerald-700" : ""
        }`}
      >
        {money(current)}
      </div>
      {prev !== undefined && (
        <div className="mt-1">
          <DeltaTag current={current} previous={prev} withPercent />
        </div>
      )}
    </div>
  );
}
