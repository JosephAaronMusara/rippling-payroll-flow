"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const P = "/payroll/tax-exemptions";

export async function addExemption(formData: FormData) {
  const scope = String(formData.get("scope") || "COMPANY");
  await prisma.taxExemption.create({
    data: {
      scope,
      employeeId: scope === "EMPLOYEE" ? String(formData.get("employeeId")) : null,
      taxType: String(formData.get("taxType") || "FUTA"),
      reason: String(formData.get("reason") || ""),
    },
  });
  revalidatePath(P);
}

export async function toggleExemption(id: string) {
  const x = await prisma.taxExemption.findUnique({ where: { id } });
  await prisma.taxExemption.update({ where: { id }, data: { active: !x?.active } });
  revalidatePath(P);
}

export async function deleteExemption(id: string) {
  await prisma.taxExemption.delete({ where: { id } });
  revalidatePath(P);
}
