"use client";

import { useState } from "react";

export interface Field {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "employee";
  options?: string[];
  defaultValue?: string | number;
  placeholder?: string;
}

export interface EmployeeOption {
  id: string;
  name: string;
}

/**
 * Generic "Add" modal used by the CRUD payroll tabs. The server action is
 * passed in as a prop (Next.js server-action reference) and receives FormData.
 */
export default function AddRecordForm({
  title,
  buttonLabel,
  action,
  fields,
  employees,
}: {
  title: string;
  buttonLabel: string;
  action: (formData: FormData) => void;
  fields: Field[];
  employees?: EmployeeOption[];
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        {buttonLabel}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="card w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button className="text-ink-500" onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>
        <form action={action} className="grid grid-cols-2 gap-4">
          {fields.map((f) => (
            <label
              key={f.name}
              className={`text-sm ${
                f.type === "select" || f.type === "employee" ? "col-span-2" : "col-span-1"
              }`}
            >
              <span className="mb-1 block font-semibold text-ink-700">{f.label}</span>
              {f.type === "employee" ? (
                <select name={f.name} required className="input-c">
                  {(employees ?? []).map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              ) : f.type === "select" ? (
                <select name={f.name} defaultValue={f.defaultValue} className="input-c">
                  {(f.options ?? []).map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  defaultValue={f.defaultValue}
                  placeholder={f.placeholder}
                  step={f.type === "number" ? "any" : undefined}
                  className="input-c"
                />
              )}
            </label>
          ))}
          <div className="col-span-2 mt-2 flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add
            </button>
          </div>
        </form>
      </div>

      <style jsx global>{`
        .input-c {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid #cbd5e1;
          padding: 0.5rem 0.625rem;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}
