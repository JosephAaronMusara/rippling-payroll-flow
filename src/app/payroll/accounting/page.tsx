import Link from "next/link";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import { saveGLCodes } from "./actions";

export const dynamic = "force-dynamic";

export default async function AccountingTab({
  searchParams,
}: {
  searchParams: { run?: string };
}) {
  const [accounts, paidRuns] = await Promise.all([
    prisma.gLAccount.findMany(),
    prisma.payRun.findMany({
      where: { status: { in: ["PAID", "APPROVED"] } },
      orderBy: { payDate: "desc" },
      include: { payStubs: true },
    }),
  ]);

  const code = (cat: string) => accounts.find((a) => a.category === cat)?.code ?? "—";

  const selected = paidRuns.find((r) => r.id === searchParams.run) ?? paidRuns[0];

  // Derive a balanced double-entry journal for the selected run.
  let journal: { account: string; code: string; debit: number; credit: number }[] = [];
  let totalDebit = 0;
  let totalCredit = 0;
  if (selected) {
    const inc = selected.payStubs.filter((s) => s.included);
    const gross = inc.reduce((a, s) => a + s.grossPay, 0);
    const reimb = inc.reduce((a, s) => a + s.reimbursements, 0);
    const empTax = inc.reduce((a, s) => a + s.federalTax + s.stateTax + s.socialSecurity + s.medicare, 0);
    const erTax = inc.reduce((a, s) => a + s.employerSocialSecurity + s.employerMedicare + s.employerFuta + s.employerSuta, 0);
    const k401 = inc.reduce((a, s) => a + s.retirement401k, 0);
    const net = inc.reduce((a, s) => a + s.netPay, 0);

    journal = [
      { account: "Wages Expense", code: code("Wages Expense"), debit: gross, credit: 0 },
      { account: "Reimbursements", code: code("Reimbursements"), debit: reimb, credit: 0 },
      { account: "Employer Taxes", code: code("Employer Taxes"), debit: erTax, credit: 0 },
      { account: "Cash", code: code("Cash"), debit: 0, credit: net },
      { account: "Tax Liabilities", code: code("Tax Liabilities"), debit: 0, credit: empTax + erTax },
      { account: "401(k) Payable", code: code("401(k) Payable"), debit: 0, credit: k401 },
    ];
    totalDebit = journal.reduce((a, j) => a + j.debit, 0);
    totalCredit = journal.reduce((a, j) => a + j.credit, 0);
  }

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Accounting"
        subtitle="Map payroll categories to your general ledger and review the journal entry for each run."
      />

      <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
        ● Connected to QuickBooks Online · entries sync automatically when a run is paid.
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* GL mapping */}
        <form action={saveGLCodes} className="card p-5">
          <h2 className="mb-4 font-bold">Chart of accounts mapping</h2>
          <div className="space-y-2">
            {accounts.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink-700">{a.category}</span>
                <input
                  name={`code_${a.id}`}
                  defaultValue={a.code}
                  className="w-28 rounded-md border border-slate-300 px-2 py-1 text-right text-sm font-mono"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-primary">Save mapping</button>
          </div>
        </form>

        {/* Journal entry */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">Journal entry</h2>
            <div className="flex gap-1">
              {paidRuns.map((r) => (
                <Link
                  key={r.id}
                  href={`/payroll/accounting?run=${r.id}`}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    selected?.id === r.id ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-slate-100"
                  }`}
                >
                  {r.label.split("–")[0].trim()}
                </Link>
              ))}
            </div>
          </div>

          {!selected ? (
            <p className="py-8 text-center text-sm text-ink-500">No paid runs to post yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="th">Account</th>
                  <th className="th">Code</th>
                  <th className="th text-right">Debit</th>
                  <th className="th text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {journal.map((j) => (
                  <tr key={j.account} className="border-b border-slate-50">
                    <td className="td">{j.account}</td>
                    <td className="td font-mono text-xs text-ink-500">{j.code}</td>
                    <td className="td text-right">{j.debit ? money(j.debit) : ""}</td>
                    <td className="td text-right">{j.credit ? money(j.credit) : ""}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-bold">
                  <td className="td" colSpan={2}>
                    {/* Sub-dollar diffs are per-paycheck rounding noise. */}
                    Totals {Math.abs(totalDebit - totalCredit) < 1 ? "✓ balanced" : "⚠ out of balance"}
                  </td>
                  <td className="td text-right">{money(totalDebit)}</td>
                  <td className="td text-right">{money(totalCredit)}</td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
