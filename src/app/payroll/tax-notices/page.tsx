import { prisma } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import AddRecordForm from "@/components/crud/AddRecordForm";
import { DeleteButton, ActionButton } from "@/components/crud/RowActions";
import { addNotice, markFiled, markPaidNotice, deleteNotice } from "./actions";

export const dynamic = "force-dynamic";

const STATUS = {
  EXPECTED: { label: "Expected", c: "bg-slate-100 text-slate-700" },
  ACTION_NEEDED: { label: "Action needed", c: "bg-rose-100 text-rose-700" },
  FILED: { label: "Filed", c: "bg-blue-100 text-blue-800" },
  PAID: { label: "Paid", c: "bg-emerald-100 text-emerald-700" },
} as Record<string, { label: string; c: string }>;

export default async function TaxNoticesTab() {
  const items = await prisma.taxNotice.findMany({ orderBy: { dueDate: "asc" } });
  const open = items.filter((n) => ["EXPECTED", "ACTION_NEEDED"].includes(n.status));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Expected Tax Notices"
        subtitle={`${open.length} open filings — Rippling tracks every federal, state and local return.`}
        action={
          <AddRecordForm
            title="Add expected tax notice"
            buttonLabel="+ Add notice"
            action={addNotice}
            fields={[
              { name: "agency", label: "Agency", type: "text", placeholder: "IRS" },
              { name: "jurisdiction", label: "Jurisdiction", type: "text", placeholder: "Federal" },
              { name: "form", label: "Form", type: "text", placeholder: "Form 941 (Quarterly)" },
              { name: "period", label: "Period", type: "text", placeholder: "Q3 2026" },
              { name: "dueDate", label: "Due date", type: "date", defaultValue: "2026-10-31" },
              { name: "amount", label: "Amount ($)", type: "number", defaultValue: 0 },
            ]}
          />
        }
      />

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="th">Agency</th>
              <th className="th">Jurisdiction</th>
              <th className="th">Form</th>
              <th className="th">Period</th>
              <th className="th">Due</th>
              <th className="th text-right">Amount</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((n) => {
              const s = STATUS[n.status];
              return (
                <tr key={n.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="td font-semibold">{n.agency}</td>
                  <td className="td">{n.jurisdiction}</td>
                  <td className="td">{n.form}</td>
                  <td className="td">{n.period}</td>
                  <td className="td">{shortDate(n.dueDate)}</td>
                  <td className="td text-right font-semibold">{money(n.amount)}</td>
                  <td className="td">
                    <span className={`badge ${s.c}`}>{s.label}</span>
                  </td>
                  <td className="td">
                    <div className="flex justify-end gap-3">
                      {["EXPECTED", "ACTION_NEEDED"].includes(n.status) && (
                        <ActionButton id={n.id} action={markFiled} label="Mark filed" />
                      )}
                      {n.status === "FILED" && (
                        <ActionButton id={n.id} action={markPaidNotice} label="Mark paid" />
                      )}
                      <DeleteButton id={n.id} action={deleteNotice} confirmText="Delete this notice?" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
