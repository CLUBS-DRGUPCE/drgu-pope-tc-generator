import { NextResponse } from "next/server"
import { readFile } from "fs/promises"
import path from "path"
import { prisma } from "@/lib/prisma"
import { generateCertificatePdf, type CertificateData, type CertificateSettings } from "@/lib/pdf/certificate"
import { getSettings } from "@/lib/queries"

let cachedLogo: Uint8Array | null = null
let logoLoaded = false

async function loadLogo(): Promise<Uint8Array | null> {
  if (logoLoaded) return cachedLogo
  logoLoaded = true
  try {
    const filePath = path.join(process.cwd(), "public", "college-logo.png")
    const buf = await readFile(filePath)
    cachedLogo = new Uint8Array(buf)
  } catch {
    cachedLogo = null
  }
  return cachedLogo
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get("mode") ?? "download" // download | inline
  const skipLog = searchParams.get("preview") === "1"

  const student = await prisma.student.findUnique({ where: { id } })
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 })
  }

  const settingsRows = await getSettings()
  const settings: CertificateSettings = {
    collegeName: settingsRows.collegeName ?? "DR.G.U.POPE COLLEGE OF ENGINEERING",
    collegeAddress:
      settingsRows.collegeAddress ?? "Pope Nagar, Sawyerpuram Thoothukudi District – 628 251",
    approvalLine:
      settingsRows.approvalLine ??
      "(Approved by AICTE, New Delhi, and Affiliated to Anna University- Chennai)",
  }

  const data: CertificateData = {
    tcNo: student.tcNo,
    rollNo: student.rollNo,
    admissionNo: student.admissionNo,
    studentName: student.studentName,
    fatherName: student.fatherName,
    nationality: student.nationality,
    religion: student.religion,
    community: student.community,
    subcaste: student.subcaste,
    gender: student.gender,
    dob: student.dob,
    dobWords: student.dobWords,
    admissionDate: student.admissionDate,
    courseAdmitted: student.courseAdmitted,
    courseStudied: student.courseStudied,
    promotionStatus: student.promotionStatus,
    leavingDate: student.leavingDate,
    issueDate: student.issueDate,
    umisId: student.umisId,
    emisId: student.emisId,
    ccNo: student.ccNo,
    department: student.department,
    studyingDate: student.studyingDate,
    character: student.character,
  }

  const logo = await loadLogo()
  const pdfBytes = await generateCertificatePdf(data, settings, logo)

  if (!skipLog) {
    await prisma.$transaction([
      prisma.certificateLog.create({
        data: {
          studentId: student.id,
          rollNo: student.rollNo,
          studentName: student.studentName,
          tcNo: student.tcNo,
        },
      }),
      prisma.student.update({
        where: { id: student.id },
        data: {
          certificateCount: { increment: 1 },
          lastGeneratedAt: new Date(),
        },
      }),
    ])
  }

  const filename = `TC_${student.rollNo || student.id}.pdf`
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${mode === "inline" ? "inline" : "attachment"}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  })
}
