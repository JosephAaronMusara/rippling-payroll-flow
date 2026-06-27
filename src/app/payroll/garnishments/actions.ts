"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const P = "/payroll/garnishments";

export async function addGarnishment(formData: FormData) {
  await prisma.garnishment.create({
    data: {
      employeeId: String(formData.get("employeeId")),
      type: String(formData.get("type") || "Creditor Debt"),
      caseNumber: String(formData.get("caseNumber") || ""),
      agency: String(formData.get("agency") || ""),
      calcType: String(formData.get("calcType") || "FIXED"),
      amount: Number(formData.get("amount") || 0),
      maxPercent: Number(formData.get("maxPercent") || 0),
    },
  });
  revalidatePath(P);
}

export async function releaseGarnishment(id: string) {
  await prisma.garnishment.update({ where: { id }, data: { status: "RELEASED" } });
  revalidatePath(P);
}

export async function deleteGarnishment(id: string) {
  await prisma.garnishment.delete({ where: { id } });
  revalidatePath(P);
}
