import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import AddRecordForm from "@/components/crud/AddRecordForm";
import { DeleteButton, ActionButton } from "@/components/crud/RowActions";
import { addGarnishment, releaseGarnishment, deleteGarnishment } from "./actions";

export const dynamic = "force-dynamic";

export default async function GarnishmentsTab() {
  const [items, employees] = await Promise.all([
    prisma.garnishment.findMany({ orderBy: { createdAt: "desc" }, include: { employee: true } }),
    prisma.employee.findMany({ orderBy: { firstName: "asc" } }),
  ]);
  const empOptions = employees.map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Garnishments"
        subtitle="Court-ordered wage withholdings — withheld and remitted to the issuing agency each run."
        action={
          <AddRecordForm
            title="Add garnishment"
            buttonLabel="+ Add garnishment"
            action={addGarnishment}
            employees={empOptions}
            fields={[
              { name: "employeeId", label: "Employee", type: "employee" },
              { name: "type", label: "Type", type: "select", options: ["Child Support", "Tax Levy", "Creditor Debt", "Student Loan", "Bankruptcy"] },
              { name: "caseNumber", label: "Case number", type: "text", placeholder: "CS-2026-00000" },
              { name: "agency", label: "Issuing agency", type: "text", placeholder: "CA State Disbursement Unit" },
              { name: "calcType", label: "Calculation", type: "select", options: ["FIXED", "PERCENT"] },
              { name: "amount", label: "Amount ($ or %)", type: "number", defaultValue: 200 },
              { name: "maxPercent", label: "Max % of disposable income", type: "number", defaultValue: 50 },
            ]}
          />
        }
      />

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Employee</th>
              <th className="th">Type</th>
              <th className="th">Case #</th>
              <th className="th">Agency</th>
              <th className="th text-right">Per period</th>
              <th className="th text-right">Max %</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((g) => (
              <tr key={g.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="td font-semibold">
                  {g.employee.firstName} {g.employee.lastName}
                </td>
                <td className="td">{g.type}</td>
                <td className="td font-mono text-xs">{g.caseNumber}</td>
                <td className="td text-ink-500">{g.agency}</td>
                <td className="td text-right font-semibold">
                  {g.calcType === "PERCENT" ? `${g.amount}%` : money(g.amount)}
                </td>
                <td className="td text-right">{g.maxPercent ? `${g.maxPercent}%` : "—"}</td>
                <td className="td">
                  <span className={`badge ${g.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {g.status[0] + g.status.slice(1).toLowerCase()}
                  </span>
                </td>
                <td className="td">
                  <div className="flex justify-end gap-3">
                    {g.status === "ACTIVE" && (
                      <ActionButton id={g.id} action={releaseGarnishment} label="Release" />
                    )}
                    <DeleteButton id={g.id} action={deleteGarnishment} confirmText="Delete this garnishment?" />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={8} className="td py-12 text-center text-ink-500">
                  No garnishments on file.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
