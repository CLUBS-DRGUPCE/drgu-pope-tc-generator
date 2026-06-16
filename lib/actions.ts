"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"

export async function updateSettings(data: {
  collegeName: string
  collegeAddress: string
  approvalLine: string
  certificatePrefix: string
  logoPath?: string
}) {
  await prisma.settings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  })
  revalidatePath("/settings")
  revalidatePath("/")
  return { ok: true }
}

export async function logCertificate(input: {
  studentName: string
  rollNo: string
  tcNo?: string | null
  type?: string
}) {
  await prisma.certificateLog.create({
    data: {
      studentName: input.studentName,
      rollNo: input.rollNo,
      tcNo: input.tcNo ?? null,
      type: input.type ?? "TRANSFER_CONDUCT",
    },
  })
  revalidatePath("/logs")
  revalidatePath("/")
  return { ok: true }
}

export async function deleteStudent(id: string) {
  await prisma.student.delete({ where: { id } })
  revalidatePath("/students")
  revalidatePath("/")
  return { ok: true }
}
