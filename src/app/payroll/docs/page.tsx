import Link from "next/link";
import { prisma } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import DocDownload from "@/components/DocDownload";

export const dynamic = "force-dynamic";

const SECTIONS = [
  { key: "stubs", label: "Pay Stubs" },
  { key: "forms", label: "Tax Forms (W-2 / 1099)" },
  { key: "filings", label: "Tax Filings" },
];

export default async function DocsTab({
  searchParams,
}: {
  searchParams: { doc?: string };
}) {
  const doc = searchParams.doc ?? "stubs";

  const [paidRuns, employees, notices, settings] = await Promise.all([
    prisma.payRun.findMany({
      where: { status: { in: ["PAID", "APPROVED"] } },
      orderBy: { payDate: "desc" },
      include: { payStubs: { include: { employee: true } } },
    }),
    prisma.employee.findMany({ orderBy: { lastName: "asc" } }),
    prisma.taxNotice.findMany({ orderBy: { dueDate: "desc" } }),
    prisma.payrollSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  const company = settings?.legalName ?? "FSB Demo, Inc.";

  function stubText(s: (typeof paidRuns)[number]["payStubs"][number], runLabel: string, payDate: Date) {
    return [
      `${company} — PAY STUB`,
      `Pay period: ${runLabel}    Pay date: ${shortDate(payDate)}`,
      `Employee: ${s.employee.firstName} ${s.employee.lastName} (${s.employee.title})`,
      ``,
      `Gross pay ............. ${money(s.grossPay)}`,
      `Federal tax .......... -${money(s.federalTax)}`,
      `State tax ............ -${money(s.stateTax)}`,
      `Social Security ...... -${money(s.socialSecurity)}`,
      `Medicare ............. -${money(s.medicare)}`,
      `401(k) ............... -${money(s.retirement401k)}`,
      `Reimbursements ....... +${money(s.reimbursements)}`,
      `-----------------------------------`,
      `NET PAY .............. ${money(s.netPay)}`,
    ].join("\n");
  }

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Documents"
        subtitle="Pay stubs, year-end tax forms and government filings — all downloadable."
      />

      <div className="mb-4 flex gap-1">
        {SECTIONS.map((s) => (
          <Link
            key={s.key}
            href={`/payroll/docs?doc=${s.key}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              doc === s.key ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-slate-100"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Document</th>
              <th className="th">Detail</th>
              <th className="th">Date</th>
              <th className="th text-right">Download</th>
            </tr>
          </thead>
          <tbody>
            {doc === "stubs" &&
              paidRuns.flatMap((r) =>
                r.payStubs
                  .filter((s) => s.included)
                  .map((s) => (
                    <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                      <td className="td font-semibold">
                        Pay stub — {s.employee.firstName} {s.employee.lastName}
                      </td>
                      <td className="td text-ink-500">{r.label} · {money(s.netPay)} net</td>
                      <td className="td">{shortDate(r.payDate)}</td>
                      <td className="td text-right">
                        <DocDownload
                          filename={`paystub_${s.employee.lastName}_${shortDate(r.payDate)}.txt`}
                          content={stubText(s, r.label, r.payDate)}
                        />
                      </td>
                    </tr>
                  ))
              )}

            {doc === "forms" &&
              employees.map((e) => {
                const is1099 = e.payType === "CONTRACTOR";
                const form = is1099 ? "1099-NEC" : "W-2";
                return (
                  <tr key={e.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="td font-semibold">
                      {form} (2026) — {e.firstName} {e.lastName}
                    </td>
                    <td className="td text-ink-500">{e.title} · {e.department}</td>
                    <td className="td">Jan 31, 2027</td>
                    <td className="td text-right">
                      <DocDownload
                        filename={`${form}_2026_${e.lastName}.txt`}
                        content={`${company}\n${form} (2026)\nEmployee: ${e.firstName} ${e.lastName}\nSSN: ${e.ssn ?? "—"}\nWork state: ${e.state}\n\n[Demo form — figures populate at year end.]`}
                        label={`Download ${form}`}
                      />
                    </td>
                  </tr>
                );
              })}

            {doc === "filings" &&
              notices.map((n) => (
                <tr key={n.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="td font-semibold">{n.form}</td>
                  <td className="td text-ink-500">
                    {n.agency} · {n.jurisdiction} · {n.period} · {money(n.amount)}
                  </td>
                  <td className="td">{shortDate(n.dueDate)}</td>
                  <td className="td text-right">
                    <DocDownload
                      filename={`${n.form.replace(/[^a-z0-9]/gi, "_")}_${n.period.replace(/\s/g, "")}.txt`}
                      content={`${company}\n${n.form} — ${n.jurisdiction} (${n.agency})\nPeriod: ${n.period}\nAmount: ${money(n.amount)}\nStatus: ${n.status}\nDue: ${shortDate(n.dueDate)}`}
                    />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
