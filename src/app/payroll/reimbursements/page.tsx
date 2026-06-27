import { prisma } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import AddRecordForm from "@/components/crud/AddRecordForm";
import { DeleteButton, ActionButton } from "@/components/crud/RowActions";
import { addReimbursement, approveReimbursement, deleteReimbursement } from "./actions";

export const dynamic = "force-dynamic";

const STATUS = {
  PENDING: "bg-amber-100 text-amber-800",
  APPROVED: "bg-blue-100 text-blue-800",
  PAID: "bg-emerald-100 text-emerald-700",
} as Record<string, string>;

export default async function ReimbursementsTab() {
  const [items, employees] = await Promise.all([
    prisma.reimbursement.findMany({
      orderBy: { date: "desc" },
      include: { employee: true },
    }),
    prisma.employee.findMany({ orderBy: { firstName: "asc" } }),
  ]);

  const total = items.reduce((s, r) => s + r.amount, 0);
  const empOptions = employees.map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Reimbursements"
        subtitle={`${items.length} requests · ${money(total)} total — paid out with the next payroll`}
        action={
          <AddRecordForm
            title="Add reimbursement"
            buttonLabel="+ Add reimbursement"
            action={addReimbursement}
            employees={empOptions}
            fields={[
              { name: "employeeId", label: "Employee", type: "employee" },
              { name: "date", label: "Date", type: "date", defaultValue: "2026-06-20" },
              { name: "amount", label: "Amount ($)", type: "number", defaultValue: 100 },
              { name: "category", label: "Category", type: "select", options: ["Travel", "Meals", "Software", "Conference", "Equipment", "Other"] },
              { name: "memo", label: "Memo", type: "text", placeholder: "What was it for?" },
            ]}
          />
        }
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Employee</th>
              <th className="th">Date</th>
              <th className="th">Category</th>
              <th className="th">Memo</th>
              <th className="th text-right">Amount</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="td font-semibold">
                  {r.employee.firstName} {r.employee.lastName}
                </td>
                <td className="td">{shortDate(r.date)}</td>
                <td className="td">{r.category}</td>
                <td className="td text-ink-500">{r.memo ?? "—"}</td>
                <td className="td text-right font-semibold">{money(r.amount)}</td>
                <td className="td">
                  <span className={`badge ${STATUS[r.status]}`}>{r.status[0] + r.status.slice(1).toLowerCase()}</span>
                </td>
                <td className="td">
                  <div className="flex justify-end gap-3">
                    {r.status === "PENDING" && (
                      <ActionButton id={r.id} action={approveReimbursement} label="Approve" />
                    )}
                    <DeleteButton id={r.id} action={deleteReimbursement} confirmText="Delete this reimbursement?" />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="td py-12 text-center text-ink-500">
                  No reimbursements yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
