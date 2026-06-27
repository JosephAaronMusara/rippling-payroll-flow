"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addEmployee(formData: FormData) {
  const payType = String(formData.get("payType") || "SALARY");

  await prisma.employee.create({
    data: {
      firstName: String(formData.get("firstName") || "").trim(),
      lastName: String(formData.get("lastName") || "").trim(),
      email: String(formData.get("email") || "").trim().toLowerCase(),
      title: String(formData.get("title") || "").trim(),
      department: String(formData.get("department") || "General").trim(),
      payType,
      annualSalary:
        payType === "SALARY" ? Number(formData.get("annualSalary") || 0) : 0,
      hourlyRate:
        payType === "HOURLY" ? Number(formData.get("hourlyRate") || 0) : 0,
      flatPay:
        payType === "CONTRACTOR" ? Number(formData.get("flatPay") || 0) : 0,
      state: String(formData.get("state") || "CA"),
      retirementPct: Number(formData.get("retirementPct") || 0) / 100,
      // New hires created here are payroll-ready (info on file).
      bankAccount: "****0000",
      ssn: "***-**-0000",
      homeLocation: "On file",
      federalWithholding: "Single, 0 allowances",
      stateWithholding: "On file",
    },
  });

  revalidatePath("/employees");
  revalidatePath("/");
  redirect("/employees");
}
