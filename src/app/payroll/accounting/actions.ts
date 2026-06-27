"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function saveGLCodes(formData: FormData) {
  const accounts = await prisma.gLAccount.findMany();
  for (const a of accounts) {
    const code = formData.get(`code_${a.id}`);
    if (code != null) {
      await prisma.gLAccount.update({ where: { id: a.id }, data: { code: String(code) } });
    }
  }
  revalidatePath("/payroll/accounting");
}
