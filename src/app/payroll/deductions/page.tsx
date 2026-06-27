import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import AddRecordForm from "@/components/crud/AddRecordForm";
import { DeleteButton, ActionButton } from "@/components/crud/RowActions";
import { addDeduction, toggleDeduction, deleteDeduction } from "./actions";

export const dynamic = "force-dynamic";

export default async function DeductionsTab() {
  const [items, employees] = await Promise.all([
    prisma.deduction.findMany({ orderBy: { createdAt: "desc" }, include: { employee: true } }),
    prisma.employee.findMany({ orderBy: { firstName: "asc" } }),
  ]);
  const empOptions = employees.map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Deductions"
        subtitle="Recurring employee deductions — applied automatically each pay run."
        action={
          <AddRecordForm
            title="Add deduction"
            buttonLabel="+ Add deduction"
            action={addDeduction}
            employees={empOptions}
            fields={[
              { name: "employeeId", label: "Employee", type: "employee" },
              { name: "type", label: "Type", type: "select", options: ["401(k)", "Medical", "Dental", "Vision", "HSA", "FSA", "Custom"] },
              { name: "calcType", label: "Calculation", type: "select", options: ["FIXED", "PERCENT"] },
              { name: "amount", label: "Amount ($ or %)", type: "number", defaultValue: 100 },
              { name: "preTax", label: "Tax treatment", type: "select", options: ["Pre-tax", "Post-tax"] },
            ]}
          />
        }
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Employee</th>
              <th className="th">Type</th>
              <th className="th">Tax treatment</th>
              <th className="th text-right">Per pay period</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="td font-semibold">
                  {d.employee.firstName} {d.employee.lastName}
                </td>
                <td className="td">{d.type}</td>
                <td className="td">
                  <span className={`badge ${d.preTax ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-700"}`}>
                    {d.preTax ? "Pre-tax" : "Post-tax"}
                  </span>
                </td>
                <td className="td text-right font-semibold">
                  {d.calcType === "PERCENT" ? `${d.amount}%` : money(d.amount)}
                </td>
                <td className="td">
                  <span className={`badge ${d.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {d.active ? "Active" : "Paused"}
                  </span>
                </td>
                <td className="td">
                  <div className="flex justify-end gap-3">
                    <ActionButton id={d.id} action={toggleDeduction} label={d.active ? "Pause" : "Resume"} />
                    <DeleteButton id={d.id} action={deleteDeduction} confirmText="Delete this deduction?" />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="td py-12 text-center text-ink-500">
                  No deductions configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
