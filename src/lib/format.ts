export function money(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function shortDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function initials(first: string, last: string): string {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

// Friendly label + color for each pay-run status.
export const STATUS_META: Record<string, { label: string; classes: string }> = {
  DRAFT: { label: "Draft", classes: "bg-slate-100 text-slate-700" },
  PENDING_APPROVAL: {
    label: "Pending approval",
    classes: "bg-amber-100 text-amber-800",
  },
  APPROVED: { label: "Approved", classes: "bg-blue-100 text-blue-800" },
  PAID: { label: "Paid", classes: "bg-emerald-100 text-emerald-800" },
  FAILED: { label: "Auto-approval failed", classes: "bg-rose-100 text-rose-700" },
  ARCHIVED: { label: "Archived", classes: "bg-slate-100 text-slate-500" },
};

export function fullDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
