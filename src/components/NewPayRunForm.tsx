"use client";

import { useState } from "react";
import { createScheduledRun } from "@/app/payroll/actions";

export default function NewPayRunForm() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  if (!open) {
    return (
      <button className="btn-ghost" onClick={() => setOpen(true)}>
        + New scheduled run
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="card w-full max-w-md p-6">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold">New scheduled pay run</h2>
          <button className="text-ink-500" onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-ink-500">
          We&apos;ll generate a draft paycheck for every active employee.
          Anyone missing critical info is excluded until it&apos;s resolved.
        </p>
        <form
          action={createScheduledRun}
          onSubmit={() => setPending(true)}
          className="space-y-3"
        >
          <Field name="periodStart" label="Period start" defaultValue="2026-07-01" />
          <Field name="periodEnd" label="Period end" defaultValue="2026-07-15" />
          <Field name="approveBy" label="Approve by" defaultValue="2026-07-16" />
          <Field name="payDate" label="Pay date" defaultValue="2026-07-20" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Generating…" : "Create & run"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-ink-700">{label}</span>
      <input
        name={name}
        type="date"
        defaultValue={defaultValue}
        required
        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
      />
    </label>
  );
}
