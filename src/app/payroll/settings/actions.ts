"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveSettings(formData: FormData) {
  const str = (k: string) => String(formData.get(k) ?? "");
  await prisma.payrollSettings.upsert({
    where: { id: "singleton" },
    update: {
      legalName: str("legalName"),
      ein: str("ein"),
      payFrequency: str("payFrequency"),
      payDay: str("payDay"),
      principalOfficer: str("principalOfficer"),
      bankName: str("bankName"),
      bankLast4: str("bankLast4"),
      defaultWorkLocation: str("defaultWorkLocation"),
      approvalLeadDays: Number(formData.get("approvalLeadDays") || 4),
      autoRun: formData.get("autoRun") === "on",
    },
    create: { id: "singleton" },
  });
  revalidatePath("/payroll/settings");
  redirect("/payroll/settings?saved=1");
}
