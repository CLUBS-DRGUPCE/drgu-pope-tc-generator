import { prisma } from "@/lib/prisma"

export async function getDashboardStats() {
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  const [totalStudents, totalCerts, todayCerts, lastStudent, lastLog] = await Promise.all([
    prisma.student.count(),
    prisma.certificateLog.count(),
    prisma.certificateLog.count({ where: { generatedAt: { gte: startOfToday } } }),
    prisma.student.findFirst({ orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    prisma.certificateLog.findMany({
      orderBy: { generatedAt: "desc" },
      take: 5,
    }),
  ])

  return {
    totalStudents,
    totalCerts,
    todayCerts,
    lastImportDate: lastStudent?.createdAt ?? null,
    recentLogs: lastLog,
  }
}

export interface StudentListParams {
  q?: string
  department?: string
  page?: number
  pageSize?: number
}

export async function getStudents({ q, department, page = 1, pageSize = 10 }: StudentListParams) {
  const where: any = {}

  if (q && q.trim()) {
    const term = q.trim()
    where.OR = [
      { studentName: { contains: term } },
      { rollNo: { contains: term } },
      { admissionNo: { contains: term } },
    ]
  }
  if (department && department !== "all") {
    where.department = department
  }

  const [items, total] = await Promise.all([
    prisma.student.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.student.count({ where }),
  ])

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) }
}

export async function getStudentById(id: string) {
  return prisma.student.findUnique({ where: { id } })
}

export async function getDepartments() {
  const rows = await prisma.student.findMany({
    where: { department: { not: null } },
    distinct: ["department"],
    select: { department: true },
    orderBy: { department: "asc" },
  })
  return rows.map((r) => r.department).filter((d): d is string => Boolean(d))
}

export async function getSettings() {
  let settings = await prisma.settings.findUnique({ where: { id: "default" } })
  if (!settings) {
    settings = await prisma.settings.create({ data: { id: "default" } })
  }
  return settings
}

export async function getCertificateLogs() {
  return prisma.certificateLog.findMany({ orderBy: { generatedAt: "desc" }, take: 500 })
}
