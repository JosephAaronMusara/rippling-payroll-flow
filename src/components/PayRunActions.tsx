"use client";

import Link from "next/link";
import { useTransition } from "react";
import { markPaid, deletePayRun } from "@/app/payroll/actions";

export default function PayRunActions({
  payRunId,
  status,
}: {
  payRunId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      {status !== "PAID" && (
        <button
          className="btn-ghost text-rose-600"
          disabled={pending}
          onClick={() => {
            if (confirm("Delete this pay run?"))
              startTransition(() => {
                deletePayRun(payRunId);
              });
          }}
        >
          Delete
        </button>
      )}

      {["DRAFT", "FAILED", "PENDING_APPROVAL"].includes(status) && (
        <Link href={`/payroll/${payRunId}/run`} className="btn-primary">
          Run payroll →
        </Link>
      )}

      {status === "APPROVED" && (
        <button
          className="btn-primary"
          disabled={pending}
          onClick={() => startTransition(() => { markPaid(payRunId); })}
        >
          Pay employees 💸
        </button>
      )}

      {status === "PAID" && (
        <span className="badge bg-emerald-100 text-emerald-800">
          ✓ Paid — direct deposits sent
        </span>
      )}
    </div>
  );
}
