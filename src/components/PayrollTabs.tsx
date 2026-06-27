"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAYROLL_TABS, PAYROLL_TAB_HREFS } from "@/lib/payroll-tabs";

export default function PayrollTabs() {
  const pathname = usePathname();

  // Only show the tab bar on the tabbed section pages — not on a specific pay
  // run, the run wizard, or the off-cycle flow.
  if (!PAYROLL_TAB_HREFS.includes(pathname)) return null;

  return (
    <div className="border-b border-slate-200 bg-white px-8 pt-5">
      <div className="flex gap-5 overflow-x-auto text-sm">
        {PAYROLL_TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`-mb-px whitespace-nowrap border-b-2 pb-2 font-semibold transition ${
                active
                  ? "border-brand-500 text-ink-900"
                  : "border-transparent text-ink-500 hover:text-ink-700"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
