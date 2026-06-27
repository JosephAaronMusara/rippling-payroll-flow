"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const P = "/payroll/deductions";

export async function addDeduction(formData: FormData) {
  await prisma.deduction.create({
    data: {
      employeeId: String(formData.get("employeeId")),
      type: String(formData.get("type") || "Custom"),
      calcType: String(formData.get("calcType") || "FIXED"),
      amount: Number(formData.get("amount") || 0),
      preTax: String(formData.get("preTax")) === "Pre-tax",
    },
  });
  revalidatePath(P);
}

export async function toggleDeduction(id: string) {
  const d = await prisma.deduction.findUnique({ where: { id } });
  await prisma.deduction.update({ where: { id }, data: { active: !d?.active } });
  revalidatePath(P);
}

export async function deleteDeduction(id: string) {
  await prisma.deduction.delete({ where: { id } });
  revalidatePath(P);
}
