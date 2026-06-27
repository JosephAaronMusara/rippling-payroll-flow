"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const P = "/payroll/tax-notices";

export async function addNotice(formData: FormData) {
  await prisma.taxNotice.create({
    data: {
      agency: String(formData.get("agency") || "IRS"),
      jurisdiction: String(formData.get("jurisdiction") || "Federal"),
      form: String(formData.get("form") || ""),
      period: String(formData.get("period") || ""),
      dueDate: new Date(String(formData.get("dueDate") || Date.now())),
      amount: Number(formData.get("amount") || 0),
    },
  });
  revalidatePath(P);
}

export async function markFiled(id: string) {
  await prisma.taxNotice.update({ where: { id }, data: { status: "FILED" } });
  revalidatePath(P);
}

export async function markPaidNotice(id: string) {
  await prisma.taxNotice.update({ where: { id }, data: { status: "PAID" } });
  revalidatePath(P);
}

export async function deleteNotice(id: string) {
  await prisma.taxNotice.delete({ where: { id } });
  revalidatePath(P);
}
