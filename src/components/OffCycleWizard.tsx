"use client";

import { useState } from "react";
import { createOffCycleRun } from "@/app/payroll/actions";

// One screen per question group, mirroring the PDF's off-cycle flow.
type Choice = { value: string; label: string; tag?: string };

export default function OffCycleWizard() {
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [data, setData] = useState({
    title: "",
    who: "",
    grossOrNet: "gross",
    viaCheck: "",
    payDate: "2026-07-10",
    displayPeriod: "no",
    pctDeductions: "no",
    bonuses: "no",
    withholdingFreq: "normal",
    additionalWithholding: "no",
  });

  const set = (patch: Partial<typeof data>) => setData((d) => ({ ...d, ...patch }));

  const steps = [
    // 0 — title + who
    <div key="0" className="space-y-8">
      <Q label="What should we call this payroll run?">
        <input
          value={data.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="Title"
          className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </Q>
      <Q label="Who do you want to pay?">
        <Radios
          name="who"
          value={data.who}
          onChange={(v) => set({ who: v })}
          options={[
            { value: "individual", label: "I'll select individual employees / contractors" },
            { value: "all-hourly", label: "All Hourly, full-time workers" },
          ]}
        />
      </Q>
    </div>,
    // 1 — gross/net + via check + pay date
    <div key="1" className="space-y-8">
      <Q label="Would you like to specify the net pay, and have Rippling calculate the gross pay from the net in this pay run?">
        <Radios
          name="gn"
          value={data.grossOrNet}
          onChange={(v) => set({ grossOrNet: v })}
          options={[
            { value: "gross", label: "I'll specify gross pay (normal pay run)", tag: "Most common" },
            { value: "net", label: "I want to enter net pay amounts" },
          ]}
        />
      </Q>
      <Q label="Do you intend to pay all employees / contractors via check?">
        <Radios
          name="check"
          value={data.viaCheck}
          onChange={(v) => set({ viaCheck: v })}
          options={[
            { value: "all-check", label: "Yes, I'll write a check for all employees / contractors" },
            { value: "mixed", label: "No, some will be paid via direct deposit or mailed check" },
          ]}
        />
      </Q>
      <Q label="Select Pay Date">
        <input
          type="date"
          value={data.payDate}
          onChange={(e) => set({ payDate: e.target.value })}
          className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </Q>
    </div>,
    // 2 — display period + pct deductions + bonuses
    <div key="2" className="space-y-8">
      <Q label="Would you like to display a pay period for this run?">
        <Radios
          name="dp"
          value={data.displayPeriod}
          onChange={(v) => set({ displayPeriod: v })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
        />
      </Q>
      <Q label="Should this off-cycle run include percentage-based employee deductions and company contributions?">
        <Radios
          name="pct"
          value={data.pctDeductions}
          onChange={(v) => set({ pctDeductions: v })}
          options={[
            { value: "yes", label: "Include percentage-based deductions" },
            { value: "no", label: "No percentage-based deductions" },
          ]}
        />
      </Q>
      <Q label="Do you intend to pay Bonuses / Commissions as a part of this special run?">
        <Radios
          name="bonus"
          value={data.bonuses}
          onChange={(v) => set({ bonuses: v })}
          options={[
            { value: "yes", label: "Yes, this run includes Bonuses / Commissions" },
            { value: "no", label: "No, there would be no Bonuses / Commissions" },
          ]}
        />
      </Q>
    </div>,
    // 3 — withholding freq + additional withholding
    <div key="3" className="space-y-8">
      <Q label="What should the withholding frequency be for regular wages in this special run? You can skip this if you don't intend to pay regular wages.">
        <Radios
          name="wf"
          value={data.withholdingFreq}
          onChange={(v) => set({ withholdingFreq: v })}
          options={[
            { value: "normal", label: "Employees' normal pay frequency" },
            { value: "choose", label: "Choose frequency" },
          ]}
        />
      </Q>
      <Q label="Would you like additional tax withholding to apply this run?">
        <Radios
          name="aw"
          value={data.additionalWithholding}
          onChange={(v) => set({ additionalWithholding: v })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
        />
      </Q>
    </div>,
  ];

  const last = step === steps.length - 1;

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <h1 className="mb-8 text-xl font-bold">Create an off-cycle payroll run</h1>
      <div className="mb-2 text-xs font-semibold text-ink-500">
        Step {step + 1} of {steps.length}
      </div>
      <div className="mb-8 h-1 w-full rounded bg-slate-200">
        <div
          className="h-1 rounded bg-brand-500 transition-all"
          style={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      {steps[step]}

      <div className="mt-10 flex justify-between">
        <button
          className="btn-ghost"
          disabled={step === 0}
          onClick={() => setStep((s) => s - 1)}
        >
          ‹ Back
        </button>
        {last ? (
          <form
            action={createOffCycleRun}
            onSubmit={() => setPending(true)}
          >
            <input type="hidden" name="title" value={data.title || "Off-cycle bonus run"} />
            <input type="hidden" name="payDate" value={data.payDate} />
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Creating…" : "Create off-cycle run"}
            </button>
          </form>
        ) : (
          <button className="btn-primary" onClick={() => setStep((s) => s + 1)}>
            Move to next step
          </button>
        )}
      </div>
    </div>
  );
}

function Q({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-ink-900">{label}</p>
      {children}
    </div>
  );
}

function Radios({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: Choice[];
}) {
  return (
    <div className="space-y-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
            value === o.value
              ? "border-brand-500 bg-brand-50"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="h-4 w-4"
          />
          <span className="flex-1">{o.label}</span>
          {o.tag && (
            <span className="badge bg-blue-100 text-blue-700">{o.tag}</span>
          )}
        </label>
      ))}
    </div>
  );
}
