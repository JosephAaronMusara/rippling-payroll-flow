import Link from "next/link";
import { prisma } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import ReportView from "@/components/ReportView";

export const dynamic = "force-dynamic";

const REPORTS = [
  { key: "register", label: "Payroll Register" },
  { key: "tax", label: "Tax Liability" },
  { key: "cash", label: "Cash Requirements" },
  { key: "department", label: "Payroll by Department" },
  { key: "contractor", label: "Contractor Payments" },
];

export default async function ReportsTab({
  searchParams,
}: {
  searchParams: { type?: string; run?: string };
}) {
  const type = searchParams.type ?? "register";
  const runs = await prisma.payRun.findMany({
    where: { status: { in: ["PAID", "APPROVED"] } },
    orderBy: { payDate: "desc" },
    include: { payStubs: { include: { employee: true } } },
  });
  const run = runs.find((r) => r.id === searchParams.run) ?? runs[0];

  let columns: string[] = [];
  let rows: (string | number)[][] = [];
  let numericFrom = 1;

  if (run) {
    const inc = run.payStubs.filter((s) => s.included);

    if (type === "register") {
      columns = ["Employee", "Dept", "Gross", "Federal", "State", "FICA", "401(k)", "Net"];
      numericFrom = 2;
      rows = inc.map((s) => [
        `${s.employee.firstName} ${s.employee.lastName}`,
        s.employee.department,
        money(s.grossPay),
        money(s.federalTax),
        money(s.stateTax),
        money(s.socialSecurity + s.medicare),
        money(s.retirement401k),
        money(s.netPay),
      ]);
    } else if (type === "tax") {
      columns = ["Tax", "Employee", "Employer", "Total"];
      numericFrom = 1;
      const sum = (f: (s: (typeof inc)[number]) => number) => inc.reduce((a, s) => a + f(s), 0);
      const fed = sum((s) => s.federalTax);
      const state = sum((s) => s.stateTax);
      const ssEe = sum((s) => s.socialSecurity);
      const ssEr = sum((s) => s.employerSocialSecurity);
      const medEe = sum((s) => s.medicare);
      const medEr = sum((s) => s.employerMedicare);
      const futa = sum((s) => s.employerFuta);
      const suta = sum((s) => s.employerSuta);
      rows = [
        ["Federal Income", money(fed), money(0), money(fed)],
        ["State Income", money(state), money(0), money(state)],
        ["Social Security", money(ssEe), money(ssEr), money(ssEe + ssEr)],
        ["Medicare", money(medEe), money(medEr), money(medEe + medEr)],
        ["FUTA", money(0), money(futa), money(futa)],
        ["SUTA", money(0), money(suta), money(suta)],
      ];
    } else if (type === "cash") {
      columns = ["Line", "Amount"];
      const net = inc.reduce((a, s) => a + s.netPay, 0);
      const eeTax = inc.reduce((a, s) => a + s.federalTax + s.stateTax + s.socialSecurity + s.medicare, 0);
      const erTax = inc.reduce((a, s) => a + s.employerSocialSecurity + s.employerMedicare + s.employerFuta + s.employerSuta, 0);
      rows = [
        ["Direct deposits", money(net)],
        ["Employee taxes", money(eeTax)],
        ["Employer taxes", money(erTax)],
        ["Total debit", money(net + eeTax + erTax)],
      ];
    } else if (type === "department") {
      columns = ["Department", "Headcount", "Gross", "Net"];
      numericFrom = 1;
      const byDept = new Map<string, { n: number; gross: number; net: number }>();
      for (const s of inc) {
        const d = byDept.get(s.employee.department) ?? { n: 0, gross: 0, net: 0 };
        d.n += 1;
        d.gross += s.grossPay;
        d.net += s.netPay;
        byDept.set(s.employee.department, d);
      }
      rows = [...byDept.entries()].map(([dept, d]) => [dept, d.n, money(d.gross), money(d.net)]);
    } else if (type === "contractor") {
      columns = ["Contractor", "Department", "1099 Payment", "Reimbursements", "Total"];
      numericFrom = 2;
      rows = inc
        .filter((s) => s.employee.payType === "CONTRACTOR")
        .map((s) => [
          `${s.employee.firstName} ${s.employee.lastName}`,
          s.employee.department,
          money(s.grossPay),
          money(s.reimbursements),
          money(s.netPay),
        ]);
    }
  }

  const reportLabel = REPORTS.find((r) => r.key === type)?.label ?? "Report";
  const filename = `${type}_${run?.label.replace(/[^a-z0-9]/gi, "_") ?? "report"}.csv`;

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Reports"
        subtitle="Generate payroll reports for any paid run and export to CSV."
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex flex-wrap gap-1">
          {REPORTS.map((r) => (
            <Link
              key={r.key}
              href={`/payroll/reports?type=${r.key}${run ? `&run=${run.id}` : ""}`}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                type === r.key ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-slate-100"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>
        {runs.length > 0 && (
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="text-ink-500">Pay run:</span>
            <div className="flex gap-1">
              {runs.map((r) => (
                <Link
                  key={r.id}
                  href={`/payroll/reports?type=${type}&run=${r.id}`}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    run?.id === r.id ? "bg-brand-500 text-white" : "text-ink-600 hover:bg-slate-100"
                  }`}
                >
                  {shortDate(r.payDate)}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {!run ? (
        <div className="card px-6 py-16 text-center text-sm text-ink-500">
          No paid runs yet — reports populate once you approve a pay run.
        </div>
      ) : (
        <>
          <h2 className="mb-2 font-bold">
            {reportLabel} · {run.label}
          </h2>
          <ReportView columns={columns} rows={rows} numericFrom={numericFrom} filename={filename} />
        </>
      )}
    </div>
  );
}
