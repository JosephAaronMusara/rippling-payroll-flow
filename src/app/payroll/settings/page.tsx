import { prisma } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";

export default async function SettingsTab({
  searchParams,
}: {
  searchParams: { saved?: string };
}) {
  const s =
    (await prisma.payrollSettings.findUnique({ where: { id: "singleton" } })) ??
    (await prisma.payrollSettings.create({ data: { id: "singleton" } }));

  return (
    <div className="px-8 py-6">
      <PageHeader
        title="Payroll Settings"
        subtitle="Company pay schedule, tax IDs, and the bank account Rippling debits."
      />

      {searchParams.saved && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
          ✓ Settings saved.
        </div>
      )}

      <form action={saveSettings} className="max-w-3xl space-y-6">
        <Section title="Company">
          <Text name="legalName" label="Legal company name" defaultValue={s.legalName} />
          <Text name="ein" label="Federal EIN" defaultValue={s.ein} />
          <Text name="principalOfficer" label="Principal officer" defaultValue={s.principalOfficer} />
          <Text name="defaultWorkLocation" label="Default work location" defaultValue={s.defaultWorkLocation} />
        </Section>

        <Section title="Pay schedule">
          <Select
            name="payFrequency"
            label="Pay frequency"
            defaultValue={s.payFrequency}
            options={["Weekly", "Bi-weekly", "Semi-monthly", "Monthly"]}
          />
          <Text name="payDay" label="Pay day" defaultValue={s.payDay} />
          <Number name="approvalLeadDays" label="Approval deadline (days before pay date)" defaultValue={s.approvalLeadDays} />
          <Toggle name="autoRun" label="Auto-run payroll when there are no errors" defaultChecked={s.autoRun} />
        </Section>

        <Section title="Funding">
          <Text name="bankName" label="Bank name" defaultValue={s.bankName} />
          <Text name="bankLast4" label="Account (last 4)" defaultValue={s.bankLast4} />
        </Section>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="mb-4 font-bold">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

function Text({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block font-semibold text-ink-700">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </label>
  );
}

function Number({ name, label, defaultValue }: { name: string; label: string; defaultValue: number }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block font-semibold text-ink-700">{label}</span>
      <input
        name={name}
        type="number"
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </label>
  );
}

function Select({
  name,
  label,
  defaultValue,
  options,
}: {
  name: string;
  label: string;
  defaultValue: string;
  options: string[];
}) {
  return (
    <label className="text-sm">
      <span className="mb-1 block font-semibold text-ink-700">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm sm:col-span-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 rounded border-slate-300" />
      <span className="font-semibold text-ink-700">{label}</span>
    </label>
  );
}
