"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const P = "/payroll/reimbursements";

export async function addReimbursement(formData: FormData) {
  await prisma.reimbursement.create({
    data: {
      employeeId: String(formData.get("employeeId")),
      date: new Date(String(formData.get("date") || Date.now())),
      amount: Number(formData.get("amount") || 0),
      category: String(formData.get("category") || "Travel"),
      memo: String(formData.get("memo") || "") || null,
    },
  });
  revalidatePath(P);
}

export async function approveReimbursement(id: string) {
  await prisma.reimbursement.update({ where: { id }, data: { status: "APPROVED" } });
  revalidatePath(P);
}

export async function deleteReimbursement(id: string) {
  await prisma.reimbursement.delete({ where: { id } });
  revalidatePath(P);
}
