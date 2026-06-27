"use client";

import Link from "next/link";
import { useState } from "react";
import { money, initials } from "@/lib/format";

export interface PersonRow {
  id: string;
  name: string;
  title: string;
  department: string;
  payType: string;
  comp: number;
  state: string;
  missing: number;
}

export default function PeopleTable({ people }: { people: PersonRow[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("ALL");

  const filtered = people.filter((p) => {
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.title.toLowerCase().includes(q.toLowerCase()) ||
      p.department.toLowerCase().includes(q.toLowerCase());
    const matchesType = type === "ALL" || p.payType === type;
    return matchesQ && matchesType;
  });

  const comp = (p: PersonRow) =>
    p.payType === "SALARY"
      ? `${money(p.comp)}/yr`
      : p.payType === "HOURLY"
      ? `${money(p.comp)}/hr`
      : `${money(p.comp)} · 1099`;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search people"
          className="w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        />
        <div className="flex gap-1">
          {["ALL", "SALARY", "HOURLY", "CONTRACTOR"].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                type === t ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-slate-100"
              }`}
            >
              {t === "ALL" ? "All" : t[0] + t.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <span className="ml-auto text-sm text-ink-500">
          Showing {filtered.length} of {people.length}
        </span>
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="th">Name</th>
            <th className="th">Department</th>
            <th className="th">Type</th>
            <th className="th">Compensation</th>
            <th className="th">Payroll status</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
              <td className="td">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {initials(p.name.split(" ")[0], p.name.split(" ")[1] ?? "")}
                  </div>
                  <div>
                    <Link href={`/employees/${p.id}`} className="font-semibold hover:text-brand-600">
                      {p.name}
                    </Link>
                    <div className="text-xs text-ink-500">{p.title}</div>
                  </div>
                </div>
              </td>
              <td className="td">{p.department}</td>
              <td className="td">{p.payType[0] + p.payType.slice(1).toLowerCase()}</td>
              <td className="td font-semibold">{comp(p)}</td>
              <td className="td">
                {p.missing > 0 ? (
                  <span className="badge bg-amber-100 text-amber-800">
                    ⚠ Missing {p.missing} details
                  </span>
                ) : (
                  <span className="badge bg-emerald-100 text-emerald-700">Ready</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
