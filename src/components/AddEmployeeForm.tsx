"use client";

import { useState } from "react";
import { addEmployee } from "@/app/employees/actions";
import { STATES } from "@/lib/payroll";

export default function AddEmployeeForm() {
  const [open, setOpen] = useState(false);
  const [payType, setPayType] = useState("SALARY");

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        + Add employee
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="card w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Add employee</h2>
          <button
            className="text-ink-500 hover:text-ink-900"
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
        </div>

        <form action={addEmployee} className="grid grid-cols-2 gap-4">
          <Field name="firstName" label="First name" required />
          <Field name="lastName" label="Last name" required />
          <Field name="email" label="Work email" type="email" required full />
          <Field name="title" label="Job title" required />
          <Field name="department" label="Department" required />

          <label className="col-span-1 text-sm">
            <span className="mb-1 block font-semibold text-ink-700">Pay type</span>
            <select
              name="payType"
              value={payType}
              onChange={(e) => setPayType(e.target.value)}
              className="input"
            >
              <option value="SALARY">Salary</option>
              <option value="HOURLY">Hourly</option>
              <option value="CONTRACTOR">Contractor (1099)</option>
            </select>
          </label>

          {payType === "SALARY" && (
            <Field name="annualSalary" label="Annual salary ($)" type="number" defaultValue="120000" />
          )}
          {payType === "HOURLY" && (
            <Field name="hourlyRate" label="Hourly rate ($)" type="number" defaultValue="30" />
          )}
          {payType === "CONTRACTOR" && (
            <Field name="flatPay" label="1099 payment / run ($)" type="number" defaultValue="5000" />
          )}

          <label className="col-span-1 text-sm">
            <span className="mb-1 block font-semibold text-ink-700">Work state</span>
            <select name="state" className="input" defaultValue="CA">
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <Field
            name="retirementPct"
            label="401(k) %"
            type="number"
            defaultValue="5"
          />

          <div className="col-span-2 mt-2 flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add employee
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid #cbd5e1;
          padding: 0.5rem 0.625rem;
          font-size: 0.875rem;
        }
        .input:focus {
          outline: 2px solid #ff4f2b;
          outline-offset: -1px;
        }
      `}</style>
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
  full,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  full?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className={`text-sm ${full ? "col-span-2" : "col-span-1"}`}>
      <span className="mb-1 block font-semibold text-ink-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        step={type === "number" ? "any" : undefined}
        className="input"
      />
    </label>
  );
}
