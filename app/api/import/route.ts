import { NextResponse } from "next/server"
import * as XLSX from "xlsx"
import { prisma } from "@/lib/prisma"
import { buildHeaderMap, REQUIRED_FIELDS, STUDENT_FIELDS, type StudentFieldKey } from "@/lib/student-fields"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface RowError {
  row: number
  message: string
}

function cellToString(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) {
    const d = value
    const dd = String(d.getDate()).padStart(2, "0")
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    return `${dd}.${mm}.${d.getFullYear()}`
  }
  return String(value).trim()
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const mode = (formData.get("mode") as string | null) ?? "upsert" // "upsert" | "skip"

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true })
    const sheetName = workbook.SheetNames[0]
    if (!sheetName) {
      return NextResponse.json({ error: "The Excel file has no sheets." }, { status: 400 })
    }

    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false, defval: "" })

    if (rows.length < 2) {
      return NextResponse.json({ error: "No data rows found in the sheet." }, { status: 400 })
    }

    const headerRow = (rows[0] as unknown[]).map((c) => cellToString(c))
    const headerMap = buildHeaderMap(headerRow)

    if (headerMap.size === 0) {
      return NextResponse.json(
        {
          error:
            "Could not recognize any column headers. Make sure the first row contains headers like 'Roll No', 'Student Name', etc.",
        },
        { status: 400 },
      )
    }

    const mappedKeys = new Set(headerMap.values())
    const missingRequired = REQUIRED_FIELDS.filter((k) => !mappedKeys.has(k))
    if (missingRequired.length > 0) {
      const labels = missingRequired
        .map((k) => STUDENT_FIELDS.find((f) => f.key === k)?.label ?? k)
        .join(", ")
      return NextResponse.json(
        { error: `Missing required column(s): ${labels}.` },
        { status: 400 },
      )
    }

    const dataRows = rows.slice(1)
    const errors: RowError[] = []
    const records: Record<StudentFieldKey, string>[] = []
    const seenRollNos = new Set<string>()
    let duplicateInFile = 0

    dataRows.forEach((raw, idx) => {
      const rowNum = idx + 2
      const arr = raw as unknown[]
      const record = {} as Record<StudentFieldKey, string>

      headerMap.forEach((key, colIndex) => {
        record[key] = cellToString(arr[colIndex])
      })

      // Skip fully empty rows
      const hasAny = Object.values(record).some((v) => v !== "")
      if (!hasAny) return

      const rowErrors: string[] = []
      for (const reqKey of REQUIRED_FIELDS) {
        if (!record[reqKey]) {
          const label = STUDENT_FIELDS.find((f) => f.key === reqKey)?.label ?? reqKey
          rowErrors.push(`${label} is required`)
        }
      }

      if (rowErrors.length > 0) {
        errors.push({ row: rowNum, message: rowErrors.join("; ") })
        return
      }

      if (seenRollNos.has(record.rollNo)) {
        duplicateInFile++
        errors.push({ row: rowNum, message: `Duplicate Roll No within file: ${record.rollNo}` })
        return
      }
      seenRollNos.add(record.rollNo)
      records.push(record)
    })

    // Detect duplicates already in the database
    const existing = await prisma.student.findMany({
      where: { rollNo: { in: records.map((r) => r.rollNo) } },
      select: { rollNo: true },
    })
    const existingRollNos = new Set(existing.map((e) => e.rollNo))

    let inserted = 0
    let updated = 0
    let skipped = 0

    for (const record of records) {
      const data: Record<string, string> = {}
      for (const field of STUDENT_FIELDS) {
        if (record[field.key] !== undefined && record[field.key] !== "") {
          data[field.key] = record[field.key]
        }
      }

      const isExisting = existingRollNos.has(record.rollNo)
      if (isExisting && mode === "skip") {
        skipped++
        continue
      }

      await prisma.student.upsert({
        where: { rollNo: record.rollNo },
        update: data,
        create: { ...data, rollNo: record.rollNo, studentName: record.studentName },
      })

      if (isExisting) updated++
      else inserted++
    }

    return NextResponse.json({
      ok: true,
      totalRows: dataRows.filter((r) => (r as unknown[]).some((c) => cellToString(c) !== "")).length,
      validRecords: records.length,
      inserted,
      updated,
      skipped,
      duplicatesInDatabase: existingRollNos.size,
      duplicatesInFile: duplicateInFile,
      errorCount: errors.length,
      errors: errors.slice(0, 100),
      recognizedColumns: Array.from(mappedKeys).map(
        (k) => STUDENT_FIELDS.find((f) => f.key === k)?.label ?? k,
      ),
    })
  } catch (err) {
    console.error("[v0] Import error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to parse the Excel file." },
      { status: 500 },
    )
  }
}
