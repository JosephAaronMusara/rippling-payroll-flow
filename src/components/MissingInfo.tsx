"use client";

import { useState } from "react";
import { requestMissingInfo } from "@/app/payroll/actions";

/**
 * A warning affordance for an employee who's missing critical payroll info.
 * Click → modal listing what's missing → "Request missing info" emails them
 * a self-serve prompt (matching the PDF), or "Add details" (admin fills in).
 */
export default function MissingInfo({
  employeeId,
  name,
  missing,
  variant = "icon",
}: {
  employeeId: string;
  name: string;
  missing: string[];
  variant?: "icon" | "link";
}) {
  const [stage, setStage] = useState<"closed" | "list" | "request" | "sent">(
    "closed"
  );

  if (missing.length === 0) return null;

  return (
    <>
      {variant === "icon" ? (
        <button
          title={`${missing.length} missing details`}
          onClick={() => setStage("list")}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-700"
        >
          ⚠
        </button>
      ) : (
        <button
          onClick={() => setStage("list")}
          className="text-sm font-semibold text-amber-700"
        >
          Missing {missing.length} critical details
        </button>
      )}

      {stage !== "closed" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          {stage === "list" && (
            <div className="card w-full max-w-md p-6">
              <div className="mb-1 flex items-start justify-between">
                <h2 className="text-lg font-bold">
                  {name}: Missing critical information
                </h2>
                <button onClick={() => setStage("closed")} className="text-ink-500">
                  ✕
                </button>
              </div>
              <p className="mb-4 text-sm text-ink-500">
                Employee is missing details required to run payroll.
              </p>
              <ul className="mb-6 space-y-1.5 text-sm">
                {missing.map((m) => (
                  <li key={m} className="flex items-center gap-2 text-ink-900">
                    <span className="text-rose-500">•</span> {m}
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2">
                <button className="btn-ghost" onClick={() => setStage("request")}>
                  Request missing info
                </button>
                <button className="btn-primary" onClick={() => setStage("closed")}>
                  Add details
                </button>
              </div>
            </div>
          )}

          {stage === "request" && (
            <div className="card w-full max-w-lg p-6">
              <div className="mb-1 flex items-start justify-between">
                <h2 className="text-lg font-bold">Request missing information</h2>
                <button onClick={() => setStage("closed")} className="text-ink-500">
                  ✕
                </button>
              </div>
              <p className="mb-3 text-sm font-semibold text-ink-700">
                Write a personalized message
              </p>
              <p className="mb-3 text-xs text-ink-500">
                OK, we&apos;ll email {name} and ask them to fill in their missing
                information. You still won&apos;t be able to run payroll for them
                until they do this, or you complete the missing information
                yourself.
              </p>
              <textarea
                className="mb-4 h-40 w-full rounded-lg border border-slate-300 p-3 text-sm"
                defaultValue={`Hi ${name.split(" ")[0]},\nAlgie Wintheiser at FSB Demo needs some information from you in order to run payroll and get you paid. Specifically, we're missing the following information:\n${missing.map((m) => "- " + m.replace("Missing ", "")).join("\n")}`}
              />
              <div className="flex justify-end gap-2">
                <button className="btn-ghost" onClick={() => setStage("closed")}>
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={async () => {
                    await requestMissingInfo(employeeId);
                    setStage("sent");
                  }}
                >
                  Finish
                </button>
              </div>
            </div>
          )}

          {stage === "sent" && (
            <div className="card w-full max-w-sm p-6 text-center">
              <div className="mb-2 text-3xl">📧</div>
              <h2 className="mb-1 text-lg font-bold">Request sent</h2>
              <p className="mb-4 text-sm text-ink-500">
                {name} has been emailed to complete their missing info.
              </p>
              <button className="btn-primary" onClick={() => setStage("closed")}>
                Done
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
