"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";
import { NAV } from "@/lib/catalog";

export default function Sidebar() {
  const pathname = usePathname();
  // Sections with children that are currently expanded.
  const [open, setOpen] = useState<Record<string, boolean>>({
    "Payroll & Time": true,
  });

  const isActive = (href?: string) =>
    href ? (href === "/" ? pathname === "/" : pathname.startsWith(href)) : false;

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 font-black text-white">
          ℞
        </div>
        <span className="text-lg font-extrabold tracking-tight">Rippling</span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-4">
        {NAV.map((item) => {
          const active =
            isActive(item.href) ||
            (item.children?.some((c) => isActive(c.href)) ?? false);

          if (item.children) {
            const expanded = open[item.label] ?? false;
            return (
              <div key={item.label}>
                <button
                  onClick={() =>
                    setOpen((o) => ({ ...o, [item.label]: !expanded }))
                  }
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    active ? "text-brand-700" : "text-ink-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                  <Icon
                    name="chevron"
                    className={`ml-auto h-4 w-4 transition ${
                      expanded ? "" : "-rotate-90"
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="ml-4 flex flex-col gap-0.5 border-l border-slate-200 pl-3">
                    {item.children.map((c) => (
                      <Link
                        key={c.label}
                        href={c.href}
                        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${
                          isActive(c.href)
                            ? "bg-brand-50 font-semibold text-brand-700"
                            : "text-ink-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs">{c.emoji}</span>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href!}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-slate-50"
              }`}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 px-5 py-3 text-xs text-ink-500">
        <div className="font-semibold text-ink-700">FSB Demo</div>
        Demo workspace
      </div>
    </aside>
  );
}
