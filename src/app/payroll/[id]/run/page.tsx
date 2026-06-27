import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { missingCriticalInfo } from "@/lib/payroll";
import RunWizard, { WizardRow, LastRunMap } from "@/components/RunWizard";

export const dynamic = "force-dynamic";

export default async function RunPayrollPage({
  params,
}: {
  params: { id: string };
}) {
  const run = await prisma.payRun.findUnique({
    where: { id: params.id },
    include: { payStubs: { include: { employee: true } } },
  });
  if (!run) notFound();

  // Baseline for "compare to last pay run".
  const lastRun = await prisma.payRun.findFirst({
    where: { status: "PAID", id: { not: run.id } },
    orderBy: { payDate: "desc" },
    include: { payStubs: true },
  });
  const lastMap: LastRunMap = {};
  for (const s of lastRun?.payStubs ?? []) {
    lastMap[s.employeeId] = {
      grossPay: s.grossPay,
      employeeTaxes: s.federalTax + s.stateTax + s.socialSecurity + s.medicare,
      employerTaxes:
        s.employerSocialSecurity +
        s.employerMedicare +
        s.employerFuta +
        s.employerSuta,
      deductions: s.retirement401k,
      netPay: s.netPay,
    };
  }

  const rows: WizardRow[] = run.payStubs.map((s) => {
    const e = s.employee;
    const missing = missingCriticalInfo(e);
    return {
      employeeId: e.id,
      name: `${e.firstName} ${e.lastName}`,
      title: e.title,
      payType: e.payType as WizardRow["payType"],
      state: e.state,
      retirementPct: e.retirementPct,
      hourlyRate: e.hourlyRate,
      missing,
      included: s.included && missing.length === 0,
      salaryPerPeriod: s.basePay,
      hours: s.hoursWorked,
      overtimeHours: s.overtimeHours,
      flatPay: e.flatPay,
      additionalPay: s.additionalPay,
      reimbursements: s.reimbursements,
      life: e.lifeInsuranceImputed,
      ltd: e.longTermDisability,
      std: e.shortTermDisability,
    };
  });

  return (
    <RunWizard
      payRunId={run.id}
      label={run.label}
      approveBy={run.approveBy.toISOString()}
      payDate={run.payDate.toISOString()}
      isOffCycle={run.isOffCycle}
      rows={rows}
      lastRun={lastMap}
    />
  );
}
