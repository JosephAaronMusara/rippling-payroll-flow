"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  calculatePay,
  PAY_PERIODS_PER_YEAR,
  type PayCalculation,
} from "@/lib/payroll";
import { money, shortDate, fullDate } from "@/lib/format";
import { finalizeRun, type StubOverride } from "@/app/payroll/actions";
import MissingInfo from "./MissingInfo";

export interface WizardRow {
  employeeId: string;
  name: string;
  title: string;
  payType: "SALARY" | "HOURLY" | "CONTRACTOR";
  state: string;
  retirementPct: number;
  hourlyRate: number;
  missing: string[];
  included: boolean;
  salaryPerPeriod: number;
  hours: number;
  overtimeHours: number;
  flatPay: number;
  additionalPay: number;
  reimbursements: number;
  life: number;
  ltd: number;
  std: number;
}

export type LastRunMap = Record<
  string,
  {
    grossPay: number;
    employeeTaxes: number;
    employerTaxes: number;
    deductions: number;
    netPay: number;
  }
>;

function recompute(r: WizardRow): PayCalculation {
  if (r.payType === "SALARY") {
    return calculatePay({
      payType: "SALARY",
      annualSalary: r.salaryPerPeriod * PAY_PERIODS_PER_YEAR,
      hourlyRate: 0,
      flatPay: 0,
      state: r.state,
      retirementPct: r.retirementPct,
      hoursWorked: 0,
      overtimeHours: 0,
      additionalPay: r.additionalPay,
      reimbursements: r.reimbursements,
    });
  }
  if (r.payType === "HOURLY") {
    return calculatePay({
      payType: "HOURLY",
      annualSalary: 0,
      hourlyRate: r.hourlyRate,
      flatPay: 0,
      state: r.state,
      retirementPct: r.retirementPct,
      hoursWorked: r.hours,
      overtimeHours: r.overtimeHours,
      additionalPay: r.additionalPay,
      reimbursements: r.reimbursements,
    });
  }
  return calculatePay({
    payType: "CONTRACTOR",
    annualSalary: 0,
    hourlyRate: 0,
    flatPay: r.flatPay,
    state: r.state,
    retirementPct: 0,
    hoursWorked: 0,
    overtimeHours: 0,
    additionalPay: r.additionalPay,
    reimbursements: r.reimbursements,
  });
}

export default function RunWizard({
  payRunId,
  label,
  approveBy,
  payDate,
  isOffCycle,
  rows: initialRows,
  lastRun,
}: {
  payRunId: string;
  label: string;
  approveBy: string;
  payDate: string;
  isOffCycle: boolean;
  rows: WizardRow[];
  lastRun: LastRunMap;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [approving, setApproving] = useState(false);

  const blocked = rows.filter((r) => r.missing.length > 0);

  // Steps: [missing details?] salaried, hourly, contractors, preview.
  const steps = useMemo(() => {
    const s: string[] = [];
    if (blocked.length > 0) s.push("missing");
    s.push("salaried", "hourly", "contractors", "preview");
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[stepIdx];

  const update = (id: string, patch: Partial<WizardRow>) =>
    setRows((rs) => rs.map((r) => (r.employeeId === id ? { ...r, ...patch } : r)));

  const salaried = rows.filter((r) => r.payType === "SALARY");
  const hourly = rows.filter((r) => r.payType === "HOURLY");
  const contractors = rows.filter((r) => r.payType === "CONTRACTOR");
  const payable = rows.filter((r) => r.included && r.missing.length === 0);

  async function approve() {
    setApproving(true);
    const overrides: StubOverride[] = rows.map((r) => {
      const c = recompute(r);
      const include = r.included && r.missing.length === 0;
      return {
        employeeId: r.employeeId,
        included: include,
        ...c,
      };
    });
    await finalizeRun(payRunId, overrides);
    router.push(`/payroll/${payRunId}`);
  }

  const titles: Record<string, string> = {
    missing: "Employees missing details",
    salaried: "Salaried employees",
    hourly: "Hourly employees",
    contractors: "Contractors",
    preview: "Preview your payroll summary",
  };

  return (
    <div className="flex min-h-full flex-col">
      {/* Wizard top bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="text-ink-400">☰</span>
          <span className="font-bold">{titles[step]}</span>
        </div>
        <button
          onClick={() => router.push("/payroll")}
          className="text-sm font-semibold text-ink-600 hover:text-ink-900"
        >
          ⤓ Save and exit
        </button>
      </div>

      <div className="flex-1 px-6 py-6">
        {/* Run meta header (not on the missing-details intro) */}
        {step !== "missing" && step !== "preview" && (
          <div className="mb-6 rounded-xl bg-white p-4 shadow-sm">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <Meta label="Pay run name" value={label} />
              <Meta label="Approval Deadline" value={`${fullDate(approveBy)} 2:30 PM PST`} />
              <Meta
                label="Pay date"
                value={
                  <>
                    {fullDate(payDate)}{" "}
                    <span className="font-semibold text-brand-600">Expedite</span>
                  </>
                }
              />
            </div>
          </div>
        )}

        {step === "missing" && (
          <MissingStep blocked={blocked} />
        )}

        {step === "salaried" && (
          <EarningsTable
            kind="salaried"
            rows={salaried}
            onChange={update}
            countLabel={`Showing ${salaried.length} of ${salaried.length}`}
          />
        )}

        {step === "hourly" && (
          <EarningsTable
            kind="hourly"
            rows={hourly}
            onChange={update}
            countLabel={`Showing ${hourly.length} of ${hourly.length}`}
          />
        )}

        {step === "contractors" && (
          <EarningsTable
            kind="contractors"
            rows={contractors}
            onChange={update}
            countLabel={`Showing ${contractors.length} of ${contractors.length}`}
          />
        )}

        {step === "preview" && (
          <PreviewStep
            rows={rows}
            payable={payable}
            blocked={blocked}
            payDate={payDate}
            lastRun={lastRun}
          />
        )}
      </div>

      {/* Footer nav */}
      <div className="sticky bottom-0 flex items-center justify-between border-t border-slate-200 bg-white px-6 py-3">
        <button
          className="btn-ghost"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
        >
          ‹ Back
        </button>

        {step === "preview" ? (
          <button className="btn-primary" disabled={approving} onClick={approve}>
            {approving ? "Approving…" : "Approve"}
          </button>
        ) : (
          <button
            className="btn-primary"
            onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
          >
            {step === "missing"
              ? "Continue"
              : step === "salaried"
              ? "Next: Hourly employees"
              : step === "hourly"
              ? "Next: Contractors"
              : "Preview payroll"}{" "}
            ›
          </button>
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <div className="mt-0.5 font-semibold text-ink-900">{value}</div>
    </div>
  );
}

function MissingStep({ blocked }: { blocked: WizardRow[] }) {
  return (
    <div className="card p-6">
      <p className="mb-6 max-w-2xl text-sm text-ink-600">
        These employees will <strong>not be included</strong> in this pay run
        until their missing information is provided. As soon as the missing
        information is provided you&apos;ll be able to include them in this pay
        run.
      </p>
      <div className="mb-2 text-sm font-semibold text-ink-700">
        Showing {blocked.length} of {blocked.length}
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="th">Employee</th>
            <th className="th">Status</th>
            <th className="th text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {blocked.map((r) => (
            <tr key={r.employeeId} className="border-b border-slate-50 last:border-0">
              <td className="td">
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs text-ink-500">{r.title}</div>
              </td>
              <td className="td">
                <span className="text-rose-600">
                  ● Missing {r.missing.length} critical details
                </span>
              </td>
              <td className="td text-right">
                <MissingInfo
                  employeeId={r.employeeId}
                  name={r.name}
                  missing={r.missing}
                  variant="link"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EarningsTable({
  kind,
  rows,
  onChange,
  countLabel,
}: {
  kind: "salaried" | "hourly" | "contractors";
  rows: WizardRow[];
  onChange: (id: string, patch: Partial<WizardRow>) => void;
  countLabel: string;
}) {
  const [tab, setTab] = useState<"Earnings" | "Deductions" | "Settings">(
    "Earnings"
  );

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            placeholder="Employee name"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
          <button className="btn-ghost px-3 py-1.5 text-xs">Add Filters</button>
          <button className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            ⬇ Import CSV Data
          </button>
        </div>
        <span className="text-sm text-ink-500">{countLabel}</span>
      </div>

      <div className="flex gap-4 border-b border-slate-100 px-4 text-sm">
        {(["Earnings", "Deductions", "Settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 py-2 font-semibold ${
              tab === t
                ? "border-brand-500 text-ink-900"
                : "border-transparent text-ink-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="px-4 py-12 text-center text-sm text-ink-500">
          No {kind} in this run.
        </div>
      ) : tab !== "Earnings" ? (
        <div className="px-4 py-12 text-center text-sm text-ink-500">
          {tab} are configured per employee. Earnings drive this run&apos;s
          paychecks.
        </div>
      ) : (
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th w-8"></th>
              <th className="th">Full name</th>
              {kind === "salaried" && (
                <>
                  <th className="th text-right">Salary</th>
                  <th className="th text-right">Life Ins. (imputed)</th>
                  <th className="th text-right">LTD (imputed)</th>
                  <th className="th text-right">Reimbursements</th>
                  <th className="th text-right">STD (imputed)</th>
                </>
              )}
              {kind === "hourly" && (
                <>
                  <th className="th text-right">Rate</th>
                  <th className="th text-right">Hours</th>
                  <th className="th text-right">Overtime hrs (1.5×)</th>
                  <th className="th text-right">Additional</th>
                  <th className="th text-right">Amount</th>
                </>
              )}
              {kind === "contractors" && (
                <>
                  <th className="th text-right">1099 Payment</th>
                  <th className="th text-right">Reimbursements</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isMissing = r.missing.length > 0;
              const calc = recompute(r);
              return (
                <tr
                  key={r.employeeId}
                  className={`border-b border-slate-50 last:border-0 ${
                    isMissing ? "bg-amber-50/40" : ""
                  }`}
                >
                  <td className="td">
                    {isMissing ? (
                      <MissingInfo
                        employeeId={r.employeeId}
                        name={r.name}
                        missing={r.missing}
                      />
                    ) : (
                      <input
                        type="checkbox"
                        checked={r.included}
                        onChange={(e) =>
                          onChange(r.employeeId, { included: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    )}
                  </td>
                  <td className="td">
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-xs text-ink-500">
                      {r.title} · {r.state}
                    </div>
                  </td>

                  {kind === "salaried" && (
                    <>
                      <NumCell
                        value={r.salaryPerPeriod}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { salaryPerPeriod: v })}
                      />
                      <ReadCell value={r.life} />
                      <ReadCell value={r.ltd} />
                      <NumCell
                        value={r.reimbursements}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { reimbursements: v })}
                      />
                      <ReadCell value={r.std} />
                    </>
                  )}

                  {kind === "hourly" && (
                    <>
                      <NumCell
                        value={r.hourlyRate}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { hourlyRate: v })}
                      />
                      <NumCell
                        value={r.hours}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { hours: v })}
                      />
                      <NumCell
                        value={r.overtimeHours}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { overtimeHours: v })}
                      />
                      <NumCell
                        value={r.additionalPay}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { additionalPay: v })}
                      />
                      <td className="td text-right font-semibold">
                        {money(calc.grossPay)}
                      </td>
                    </>
                  )}

                  {kind === "contractors" && (
                    <>
                      <NumCell
                        value={r.flatPay}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { flatPay: v })}
                      />
                      <NumCell
                        value={r.reimbursements}
                        disabled={isMissing}
                        onChange={(v) => onChange(r.employeeId, { reimbursements: v })}
                      />
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function NumCell({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <td className="td text-right">
      <input
        type="number"
        step="any"
        disabled={disabled}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-28 rounded-md border border-slate-200 px-2 py-1 text-right text-sm disabled:bg-slate-50 disabled:text-slate-400"
      />
    </td>
  );
}

function ReadCell({ value }: { value: number }) {
  return <td className="td text-right text-ink-500">{value ? value.toFixed(2) : "—"}</td>;
}

function PreviewStep({
  rows,
  payable,
  blocked,
  payDate,
  lastRun,
}: {
  rows: WizardRow[];
  payable: WizardRow[];
  blocked: WizardRow[];
  payDate: string;
  lastRun: LastRunMap;
}) {
  // Simulate the "our servers are preparing your payroll" delay from the PDF.
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  const calcs = payable.map((r) => ({ r, c: recompute(r) }));

  const directDeposits = calcs.reduce((s, x) => s + x.c.netPay, 0);
  const employeeTaxes = calcs.reduce(
    (s, x) => s + x.c.federalTax + x.c.stateTax + x.c.socialSecurity + x.c.medicare,
    0
  );
  const employerTaxes = calcs.reduce(
    (s, x) =>
      s +
      x.c.employerSocialSecurity +
      x.c.employerMedicare +
      x.c.employerFuta +
      x.c.employerSuta,
    0
  );
  const totalDebit = directDeposits + employeeTaxes + employerTaxes;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
        <p className="text-sm text-ink-600">
          Our servers are preparing your payroll. This might take a few
          seconds…
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Debit summary */}
      <div className="card p-6">
        <h3 className="mb-4 font-bold">Debit Summary</h3>
        <dl className="space-y-2 text-sm">
          <Line label="Direct Deposits" value={money(directDeposits)} />
          <Line label="Total Employee Taxes" value={`+ ${money(employeeTaxes)}`} muted />
          <Line label="Total Employer Taxes" value={`+ ${money(employerTaxes)}`} muted />
          <div className="border-t border-slate-200 pt-2">
            <Line label="Total Debit" value={money(totalDebit)} bold />
          </div>
        </dl>
        <p className="mt-3 text-xs text-ink-500">
          Rippling will debit your account ending in ******345 on{" "}
          {fullDate(payDate)} 2:30 PM PST.
        </p>
      </div>

      {/* Missing info warning */}
      {blocked.length > 0 && (
        <div className="card border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-amber-900">
                These people have missing info · Showing {blocked.length} of{" "}
                {blocked.length}
              </div>
              <p className="text-sm text-amber-800">
                This is just a warning, you can still process this payroll, but
                these people will not be paid.
              </p>
            </div>
            <button className="btn-ghost">Resolve</button>
          </div>
          <div className="mt-3 space-y-1">
            {blocked.map((b) => (
              <div key={b.employeeId} className="flex items-center gap-2 text-sm">
                <span className="text-amber-600">⚠</span>
                <span className="font-semibold">{b.name}</span>
                <span className="text-ink-500">— {b.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payroll changes vs last run */}
      <div className="card overflow-x-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <span className="text-sm font-semibold">
            Payroll changes · Showing {calcs.length} of {calcs.length}
          </span>
          <span className="rounded-md border border-slate-200 px-3 py-1 text-xs text-ink-500">
            Compare to last pay run ▾
          </span>
        </div>
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Full Name</th>
              <th className="th text-right">Gross Pay</th>
              <th className="th text-right">Employee Taxes</th>
              <th className="th text-right">Employer Taxes</th>
              <th className="th text-right">Deductions</th>
              <th className="th text-right">Net Pay</th>
            </tr>
          </thead>
          <tbody>
            {calcs.map(({ r, c }) => {
              const prev = lastRun[r.employeeId];
              const empTax = c.federalTax + c.stateTax + c.socialSecurity + c.medicare;
              const erTax =
                c.employerSocialSecurity +
                c.employerMedicare +
                c.employerFuta +
                c.employerSuta;
              return (
                <tr
                  key={r.employeeId}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="td">
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-xs text-ink-500">{r.title}</div>
                  </td>
                  <Delta value={c.grossPay} prev={prev?.grossPay} />
                  <Delta value={empTax} prev={prev?.employeeTaxes} />
                  <Delta value={erTax} prev={prev?.employerTaxes} />
                  <Delta value={c.retirement401k} prev={prev?.deductions} />
                  <Delta value={c.netPay} prev={prev?.netPay} bold />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  bold,
  muted,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-bold" : "text-ink-600"}>{label}</dt>
      <dd
        className={
          bold
            ? "text-lg font-extrabold"
            : muted
            ? "text-emerald-700"
            : "font-semibold"
        }
      >
        {value}
      </dd>
    </div>
  );
}

function Delta({
  value,
  prev,
  bold,
}: {
  value: number;
  prev?: number;
  bold?: boolean;
}) {
  const diff = prev === undefined ? 0 : value - prev;
  const show = Math.abs(diff) >= 0.01;
  return (
    <td className="td text-right">
      <div className={bold ? "font-bold" : ""}>{money(value)}</div>
      {show && (
        <div
          className={`text-xs ${diff > 0 ? "text-emerald-600" : "text-rose-500"}`}
        >
          {diff > 0 ? "▲" : "▼"} {money(Math.abs(diff))}
        </div>
      )}
    </td>
  );
}
