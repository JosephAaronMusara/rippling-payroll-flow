"use server";

import { prisma } from "@/lib/db";
import { calculatePay, missingCriticalInfo } from "@/lib/payroll";
import { shortDate } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Build the default draft pay stubs for every active employee in a run.
async function generateStubs(payRunId: string, hours: number, ot: number) {
  const employees = await prisma.employee.findMany({
    where: { status: "ACTIVE" },
  });
  for (const e of employees) {
    const blocked = missingCriticalInfo(e).length > 0;
    const calc = calculatePay({
      payType: e.payType,
      annualSalary: e.annualSalary,
      hourlyRate: e.hourlyRate,
      flatPay: e.flatPay,
      state: e.state,
      retirementPct: e.retirementPct,
      hoursWorked: hours,
      overtimeHours: ot,
      additionalPay: 0,
      reimbursements: e.reimbursements,
    });
    await prisma.payStub.create({
      data: { payRunId, employeeId: e.id, included: !blocked, ...calc },
    });
  }
}

/**
 * Create a regular scheduled pay run (an "Upcoming" run). Draft stubs are
 * generated immediately; employees missing critical info are excluded.
 */
export async function createScheduledRun(formData: FormData) {
  const periodStart = new Date(String(formData.get("periodStart")));
  const periodEnd = new Date(String(formData.get("periodEnd")));
  const payDate = new Date(String(formData.get("payDate")));
  const approveBy = new Date(String(formData.get("approveBy") || payDate));

  const run = await prisma.payRun.create({
    data: {
      label: `${shortDate(periodStart)} – ${shortDate(periodEnd)}`,
      scheduleType: "Semi-monthly",
      periodStart,
      periodEnd,
      payDate,
      approveBy,
      status: "DRAFT",
    },
  });
  await generateStubs(run.id, 88, 0);

  revalidatePath("/payroll");
  redirect(`/payroll/${run.id}/run`);
}

export interface StubOverride {
  employeeId: string;
  included: boolean;
  basePay: number;
  overtimePay: number;
  doubleOtPay: number;
  additionalPay: number;
  reimbursements: number;
  hoursWorked: number;
  overtimeHours: number;
  grossPay: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  retirement401k: number;
  employerSocialSecurity: number;
  employerMedicare: number;
  employerFuta: number;
  employerSuta: number;
  netPay: number;
}

/**
 * Final step of the wizard — persist the (possibly edited) stubs and approve
 * the run. After approval Rippling would debit the account on the pay date.
 */
export async function finalizeRun(payRunId: string, stubs: StubOverride[]) {
  for (const s of stubs) {
    const { employeeId, ...data } = s;
    await prisma.payStub.update({
      where: { payRunId_employeeId: { payRunId, employeeId } },
      data,
    });
  }
  await prisma.payRun.update({
    where: { id: payRunId },
    data: { status: "APPROVED", approvedAt: new Date() },
  });
  revalidatePath("/payroll");
  revalidatePath(`/payroll/${payRunId}`);
}

/** Mark an approved run as paid (fires direct deposits). */
export async function markPaid(payRunId: string) {
  await prisma.payRun.update({
    where: { id: payRunId },
    data: { status: "PAID", paidAt: new Date() },
  });
  revalidatePath(`/payroll/${payRunId}`);
  revalidatePath("/payroll");
  revalidatePath("/");
}

export async function deletePayRun(payRunId: string) {
  await prisma.payRun.delete({ where: { id: payRunId } });
  revalidatePath("/payroll");
  redirect("/payroll");
}

/** Email a missing-info request to an employee (demo: just logs + flag). */
export async function requestMissingInfo(employeeId: string) {
  const e = await prisma.employee.findUnique({ where: { id: employeeId } });
  console.log(`[demo] Emailed ${e?.email} to complete missing payroll info.`);
  return { ok: true };
}

/** Off-cycle (special) payroll run created by the wizard. */
export async function createOffCycleRun(formData: FormData) {
  const title = String(formData.get("title") || "Off-cycle run");
  const payDate = new Date(String(formData.get("payDate") || Date.now()));

  const run = await prisma.payRun.create({
    data: {
      label: title,
      scheduleType: "Off-cycle",
      periodStart: payDate,
      periodEnd: payDate,
      payDate,
      approveBy: payDate,
      status: "DRAFT",
      isOffCycle: true,
    },
  });
  await generateStubs(run.id, 0, 0);

  revalidatePath("/payroll");
  redirect(`/payroll/${run.id}/run`);
}
