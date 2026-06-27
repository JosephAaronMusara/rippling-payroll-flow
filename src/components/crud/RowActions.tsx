"use client";

import { useTransition } from "react";

// Generic delete button — the server action (taking the row id) is passed in.
export function DeleteButton({
  id,
  action,
  confirmText,
}: {
  id: string;
  action: (id: string) => void;
  confirmText?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirmText || confirm(confirmText)) start(() => action(id));
      }}
      className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50"
    >
      Delete
    </button>
  );
}

// Generic action button (e.g. "Mark filed", "Approve") calling action(id).
export function ActionButton({
  id,
  action,
  label,
}: {
  id: string;
  action: (id: string) => void;
  label: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => start(() => action(id))}
      className="text-xs font-semibold text-brand-600 hover:underline disabled:opacity-50"
    >
      {label}
    </button>
  );
}
