import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { money, shortDate, initials } from "@/lib/format";
import { calculatePay, missingCriticalInfo, PAY_PERIODS_PER_YEAR } from "@/lib/payroll";
import MissingInfo from "@/components/MissingInfo";

export const dynamic = "force-dynamic";

function fmtHrs(min: number) {
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

export default async function EmployeeProfile({
  params,
}: {
  params: { id: string };
}) {
  const e = await prisma.employee.findUnique({
    where: { id: params.id },
    include: { timecards: { orderBy: { date: "asc" } } },
  });
  if (!e) notFound();

  const missing = missingCriticalInfo(e);
  const isHourly = e.payType === "HOURLY";

  const regularMin = e.timecards.reduce((s, c) => s + c.regularMin, 0);
  const overtimeMin = e.timecards.reduce((s, c) => s + c.overtimeMin, 0);

  const calc = calculatePay({
    payType: e.payType,
    annualSalary: e.annualSalary,
    hourlyRate: e.hourlyRate,
    flatPay: e.flatPay,
    state: e.state,
    retirementPct: e.retirementPct,
    hoursWorked: isHourly ? (regularMin + overtimeMin) / 60 : 0,
    overtimeHours: isHourly ? overtimeMin / 60 : 0,
    additionalPay: 0,
    reimbursements: e.reimbursements,
  });

  return (
    <div className="px-8 py-6">
      <Link href="/employees" className="mb-4 inline-block text-sm font-semibold text-brand-600">
        ← All employees
      </Link>

      {/* Header */}
      <div className="card mb-6 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
            {initials(e.firstName, e.lastName)}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {e.firstName} {e.lastName}
            </h1>
            <p className="text-sm text-ink-500">{e.title}</p>
          </div>
          {missing.length > 0 && (
            <div className="ml-auto">
              <MissingInfo
                employeeId={e.id}
                name={`${e.firstName} ${e.lastName}`}
                missing={missing}
                variant="link"
              />
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-6">
          <Field label="Employment type" value={`${e.payType}, full-time`} />
          <Field label="Department" value={e.department} />
          <Field label="Work location" value={e.workLocation} />
          <Field label="Work email" value={e.email} />
          <Field label="Start date" value={shortDate(e.hireDate)} />
          <Field label="Manager" value={e.managerName ?? "—"} />
        </div>
      </div>

      {/* Payrun summary */}
      <h2 className="mb-3 font-bold">Payrun Summary</h2>
      <div className="card mb-8 overflow-x-auto p-5">
        <div className="grid min-w-[680px] grid-cols-6 gap-4 text-sm">
          <div>
            <div className="text-xs text-ink-500">
              {isHourly ? "Hours" : "Salary"}
            </div>
            <div className="mt-1 font-bold">
              {isHourly ? fmtHrs(regularMin + overtimeMin) : "—"}
            </div>
          </div>
          <Stat label="Amount" value={money(calc.grossPay)} />
          <Stat label="Life Insurance (Imputed)" value={money(e.lifeInsuranceImputed)} />
          <Stat label="Long Term Disability (Imputed)" value={money(e.longTermDisability)} />
          <Stat label="Reimbursements" value={money(e.reimbursements)} />
          <Stat label="Short Term Disability (Imputed)" value={money(e.shortTermDisability)} />
        </div>
        <p className="mt-3 text-xs text-ink-500">
          {isHourly
            ? "Computed from approved timecards below."
            : `Paid as 1/${PAY_PERIODS_PER_YEAR} of annual salary each semi-monthly run.`}
        </p>
      </div>

      {/* Time tracking (hourly) */}
      {isHourly && (
        <>
          <div className="mb-3 flex items-center gap-6 border-b border-slate-200 text-sm">
            <span className="-mb-px border-b-2 border-brand-500 pb-2 font-semibold">
              Time Tracking
            </span>
            <span className="pb-2 font-semibold text-ink-500">Hours and Rates</span>
          </div>

          <div className="card mb-4 p-5">
            <div className="grid grid-cols-3 gap-4 text-sm sm:grid-cols-6">
              <Stat label="Regular" value={fmtHrs(regularMin)} />
              <Stat label="Overtime" value={fmtHrs(overtimeMin)} />
              <Stat label="Double" value="0h 0m" />
              <Stat label="Approved / Total" value={fmtHrs(regularMin + overtimeMin)} />
              <Stat label="PTO" value="0h" />
              <Stat label="Holidays (Paid)" value="0h" />
            </div>
          </div>

          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            ⚠ There are unpaid entries in the previous pay period for this role.
            Those entries won&apos;t automatically sync to this pay run — pay them
            out in an excess hours run, or include them manually.
          </div>

          <div className="card overflow-x-auto">
            <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold">
              Timecards · Showing {e.timecards.length} of {e.timecards.length}
            </div>
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="th">Date</th>
                  <th className="th">Status</th>
                  <th className="th">Clock in</th>
                  <th className="th">Clock out</th>
                  <th className="th text-right">Duration</th>
                  <th className="th text-right">Regular</th>
                  <th className="th text-right">Overtime</th>
                </tr>
              </thead>
              <tbody>
                {e.timecards.map((c) => (
                  <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                    <td className="td">
                      <div className="flex items-center gap-2">
                        {c.missedClockout && (
                          <span
                            title="Potential missed clockout"
                            className="inline-block h-2 w-2 rounded-full bg-rose-500"
                          />
                        )}
                        {shortDate(c.date)}
                      </div>
                    </td>
                    <td className="td">
                      <span
                        className={`badge ${
                          c.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {c.status === "APPROVED" ? "Approved" : "Review"}
                      </span>
                    </td>
                    <td className="td">{c.clockIn}</td>
                    <td className="td">{c.clockOut ?? "—"}</td>
                    <td className="td text-right">
                      {fmtHrs(c.regularMin + c.overtimeMin)}
                    </td>
                    <td className="td text-right">{fmtHrs(c.regularMin)}</td>
                    <td className="td text-right">{fmtHrs(c.overtimeMin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <div className="mt-0.5 font-medium text-ink-900">{value}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-ink-500">{label}</div>
      <div className="mt-1 font-bold">{value}</div>
    </div>
  );
}
