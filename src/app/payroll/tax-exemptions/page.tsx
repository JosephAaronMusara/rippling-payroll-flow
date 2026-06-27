import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import AddRecordForm from "@/components/crud/AddRecordForm";
import { DeleteButton, ActionButton } from "@/components/crud/RowActions";
import { addExemption, toggleExemption, deleteExemption } from "./actions";

export const dynamic = "force-dynamic";

export default async function TaxExemptionsTab() {
  const [items, employees] = await Promise.all([
    prisma.taxExemption.findMany({ orderBy: { createdAt: "desc" }, include: { employee: true } }),
    prisma.employee.findMany({ orderBy: { firstName: "asc" } }),
  ]);
  const empOptions = employees.map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Tax Exemptions"
        subtitle="Company- and employee-level exemptions that change how taxes are withheld and filed."
        action={
          <AddRecordForm
            title="Add tax exemption"
            buttonLabel="+ Add exemption"
            action={addExemption}
            employees={empOptions}
            fields={[
              { name: "scope", label: "Scope", type: "select", options: ["COMPANY", "EMPLOYEE"] },
              { name: "employeeId", label: "Employee (if employee-scoped)", type: "employee" },
              { name: "taxType", label: "Tax type", type: "select", options: ["FUTA", "SUTA", "FICA", "Federal Income", "State Income", "Local"] },
              { name: "reason", label: "Reason", type: "text", placeholder: "e.g. 501(c)(3) nonprofit" },
            ]}
          />
        }
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Scope</th>
              <th className="th">Applies to</th>
              <th className="th">Tax type</th>
              <th className="th">Reason</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((x) => (
              <tr key={x.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="td">
                  <span className={`badge ${x.scope === "COMPANY" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-700"}`}>
                    {x.scope === "COMPANY" ? "Company" : "Employee"}
                  </span>
                </td>
                <td className="td font-semibold">
                  {x.employee ? `${x.employee.firstName} ${x.employee.lastName}` : "Whole company"}
                </td>
                <td className="td">{x.taxType}</td>
                <td className="td text-ink-500">{x.reason}</td>
                <td className="td">
                  <span className={`badge ${x.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {x.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="td">
                  <div className="flex justify-end gap-3">
                    <ActionButton id={x.id} action={toggleExemption} label={x.active ? "Deactivate" : "Activate"} />
                    <DeleteButton id={x.id} action={deleteExemption} confirmText="Delete this exemption?" />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="td py-12 text-center text-ink-500">
                  No exemptions configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
