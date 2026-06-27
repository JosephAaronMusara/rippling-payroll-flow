import Link from "next/link";
import { prisma } from "@/lib/db";
import { money, initials } from "@/lib/format";
import { missingCriticalInfo } from "@/lib/payroll";
import PageHeader from "@/components/PageHeader";
import AddEmployeeForm from "@/components/AddEmployeeForm";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany({
    orderBy: { lastName: "asc" },
  });

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Employees"
        subtitle={`${employees.length} people on payroll`}
        action={<AddEmployeeForm />}
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Name</th>
              <th className="th">Department</th>
              <th className="th">Pay</th>
              <th className="th">State</th>
              <th className="th">Payroll status</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => {
              const missing = missingCriticalInfo(e);
              return (
                <tr key={e.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                        {initials(e.firstName, e.lastName)}
                      </div>
                      <div>
                        <Link
                          href={`/employees/${e.id}`}
                          className="font-semibold hover:text-brand-600"
                        >
                          {e.firstName} {e.lastName}
                        </Link>
                        <div className="text-xs text-ink-500">{e.title}</div>
                      </div>
                    </div>
                  </td>
                  <td className="td">{e.department}</td>
                  <td className="td">
                    {e.payType === "SALARY" && (
                      <span className="font-semibold">{money(e.annualSalary)}/yr</span>
                    )}
                    {e.payType === "HOURLY" && (
                      <span className="font-semibold">{money(e.hourlyRate)}/hr</span>
                    )}
                    {e.payType === "CONTRACTOR" && (
                      <span className="font-semibold">{money(e.flatPay)} · 1099</span>
                    )}
                    <div className="text-xs text-ink-500">{e.payType.toLowerCase()}</div>
                  </td>
                  <td className="td">{e.state}</td>
                  <td className="td">
                    {missing.length > 0 ? (
                      <span className="badge bg-amber-100 text-amber-800">
                        ⚠ Missing {missing.length} details
                      </span>
                    ) : (
                      <span className="badge bg-emerald-100 text-emerald-700">
                        Ready
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
