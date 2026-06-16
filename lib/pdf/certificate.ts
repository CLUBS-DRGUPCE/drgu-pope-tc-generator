import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
  type RGB,
} from "pdf-lib"

export interface CertificateData {
  tcNo?: string | null
  rollNo: string
  admissionNo?: string | null
  studentName: string
  fatherName?: string | null
  nationality?: string | null
  religion?: string | null
  community?: string | null
  subcaste?: string | null
  gender?: string | null
  dob?: string | null
  dobWords?: string | null
  admissionDate?: string | null
  courseAdmitted?: string | null
  courseStudied?: string | null
  promotionStatus?: string | null
  leavingDate?: string | null
  issueDate?: string | null
  umisId?: string | null
  emisId?: string | null
  ccNo?: string | null
  department?: string | null
  studyingDate?: string | null
  character?: string | null
}

export interface CertificateSettings {
  collegeName: string
  collegeAddress: string
  approvalLine: string
}

// Legal size: 8.5in x 14in = 612 x 1008 points
const PAGE_W = 612
const PAGE_H = 1008
const BLACK = rgb(0, 0, 0)

function val(v?: string | null, fallback = ""): string {
  const s = (v ?? "").toString().trim()
  return s || fallback
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(test, size) > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : [""]
}

export async function generateCertificatePdf(
  data: CertificateData,
  settings: CertificateSettings,
  logoBytes?: Uint8Array | null,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([PAGE_W, PAGE_H])

  const serif = await pdf.embedFont(StandardFonts.TimesRoman)
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold)
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic)
  const serifBoldItalic = await pdf.embedFont(StandardFonts.TimesRomanBoldItalic)

  let logoImage = null
  if (logoBytes && logoBytes.length > 0) {
    try {
      logoImage = await pdf.embedPng(logoBytes)
    } catch {
      try {
        logoImage = await pdf.embedJpg(logoBytes)
      } catch {
        logoImage = null
      }
    }
  }

  const text = (
    s: string,
    x: number,
    yTop: number,
    font: PDFFont,
    size: number,
    color: RGB = BLACK,
  ) => {
    page.drawText(s, { x, y: PAGE_H - yTop - size, size, font, color })
  }

  const centerText = (
    s: string,
    yTop: number,
    font: PDFFont,
    size: number,
    color: RGB = BLACK,
    centerX = PAGE_W / 2,
  ) => {
    const w = font.widthOfTextAtSize(s, size)
    text(s, centerX - w / 2, yTop, font, size, color)
  }

  const hLine = (x1: number, x2: number, yTop: number, thickness = 1) => {
    page.drawLine({
      start: { x: x1, y: PAGE_H - yTop },
      end: { x: x2, y: PAGE_H - yTop },
      thickness,
      color: BLACK,
    })
  }

  const rect = (x: number, yTop: number, w: number, h: number, thickness = 1) => {
    page.drawRectangle({
      x,
      y: PAGE_H - yTop - h,
      width: w,
      height: h,
      borderColor: BLACK,
      borderWidth: thickness,
    })
  }

  const dashedLine = (x1: number, x2: number, yTop: number) => {
    page.drawLine({
      start: { x: x1, y: PAGE_H - yTop },
      end: { x: x2, y: PAGE_H - yTop },
      thickness: 1,
      color: BLACK,
      dashArray: [5, 4],
    })
  }

  // ---- Outer geometry ----
  const MARGIN = 16
  const innerLeft = MARGIN + 6
  const innerRight = PAGE_W - MARGIN - 6
  const contentW = innerRight - innerLeft

  // Divider between the two certificates
  const DIVIDER_TOP = 660 // dashed cut line position from top

  // ===== TRANSFER CERTIFICATE BOX =====
  rect(MARGIN, MARGIN, PAGE_W - MARGIN * 2, DIVIDER_TOP - MARGIN - 14, 1.5) // outer
  rect(MARGIN + 4, MARGIN + 4, PAGE_W - (MARGIN + 4) * 2, DIVIDER_TOP - MARGIN - 14 - 8, 0.75) // inner

  // Logo
  if (logoImage) {
    const logoSize = 78
    page.drawImage(logoImage, {
      x: MARGIN + 16,
      y: PAGE_H - (MARGIN + 16) - logoSize,
      width: logoSize,
      height: logoSize,
    })
  }

  // College name + approval + address
  centerText(settings.collegeName, MARGIN + 22, serifBold, 21)
  const approvalLines = wrapText(settings.approvalLine, serifItalic, 10.5, contentW - 120)
  let headY = MARGIN + 52
  for (const ln of approvalLines) {
    centerText(ln, headY, serif, 10.5)
    headY += 14
  }
  const addrLines = wrapText(settings.collegeAddress, serif, 11, contentW - 120)
  for (const ln of addrLines) {
    centerText(ln, headY, serif, 11)
    headY += 14
  }

  // Heading
  const headingY = headY + 10
  centerText("TRANSFER CERTIFICATE", headingY, serifBold, 16)
  const headW = serifBold.widthOfTextAtSize("TRANSFER CERTIFICATE", 16)
  hLine(PAGE_W / 2 - headW / 2 - 4, PAGE_W / 2 + headW / 2 + 4, headingY + 20, 1)

  // Top reference row
  const refY = headingY + 38
  const leftColX = innerLeft + 24
  const rightColX = PAGE_W / 2 + 60
  text("T.C.No", leftColX, refY, serif, 12)
  text(":", leftColX + 70, refY, serif, 12)
  text(val(data.tcNo, "—"), leftColX + 80, refY, serifBold, 12)
  text("Roll No:", rightColX, refY, serif, 12)
  text(val(data.rollNo, "—"), rightColX + 52, refY, serifBold, 12)

  text("Admission No", leftColX, refY + 20, serif, 12)
  text(":", leftColX + 70, refY + 20, serif, 12)
  text(val(data.admissionNo, "—"), leftColX + 80, refY + 20, serifBold, 12)
  text("Date", rightColX, refY + 20, serif, 12)
  text(":", rightColX + 40, refY + 20, serif, 12)
  text(val(data.issueDate, "—"), rightColX + 52, refY + 20, serifBold, 12)

  // ---- Numbered fields ----
  const numX = leftColX
  const labelX = leftColX + 22
  const colonX = PAGE_W / 2 - 18
  const valueX = colonX + 10
  const valueMaxW = innerRight - valueX - 12
  const lineGap = 19
  const labelSize = 12
  const valueSize = 12

  interface FieldRow {
    num: number
    label: string[]
    value: string
  }

  const rows: FieldRow[] = [
    { num: 1, label: ["Name of the Student"], value: val(data.studentName) },
    { num: 2, label: ["Name of the Father / Guardian"], value: val(data.fatherName, "—") },
    {
      num: 3,
      label: ["Nationality & Religion"],
      value: `${val(data.nationality, "INDIAN")} & ${val(data.religion, "REFER COMMUNITY CERTIFICATE")}`,
    },
    { num: 4, label: ["Community and Subcaste"], value: val(data.subcaste || data.community, "REFER COMMUNITY CERTIFICATE") },
    { num: 5, label: ["Sex"], value: val(data.gender, "—") },
    { num: 6, label: ["Date of birth in words"], value: `${val(data.dob)}${data.dobWords ? ` (${val(data.dobWords)})` : ""}`.trim() || "—" },
    { num: 7, label: ["Date of admission"], value: val(data.admissionDate, "—") },
    { num: 8, label: ["Class and course in which the", "Student was admitted"], value: val(data.courseAdmitted, "—") },
    { num: 9, label: ["Class and Course Studied at", "The time of leaving"], value: val(data.courseStudied, "—") },
    { num: 10, label: ["Whether qualified for promotion", "To higher studies"], value: val(data.promotionStatus, "—") },
    { num: 11, label: ["Date of leaving"], value: val(data.leavingDate, "—") },
    { num: 12, label: ["Date of issue of transfer certificate"], value: val(data.issueDate, "—") },
    { num: 13, label: ["UMIS ID"], value: val(data.umisId, "—") },
    { num: 14, label: ["EMIS ID"], value: val(data.emisId, "—") },
  ]

  let y = refY + 48
  for (const row of rows) {
    const numLabel = `${row.num}.`
    text(numLabel, numX, y, serif, labelSize)
    // label (may be multi-line)
    row.label.forEach((ln, i) => {
      text(ln, labelX, y + i * 15, serif, labelSize)
    })
    // colon + value
    const valueLines = wrapText(row.value, serifBold, valueSize, valueMaxW)
    text(":", colonX, y, serif, valueSize)
    valueLines.forEach((ln, i) => {
      text(ln, valueX, y + i * 15, serifBold, valueSize)
    })
    const rowHeight = Math.max(row.label.length, valueLines.length) * 15
    y += rowHeight + (lineGap - 15)
  }

  // Principal line (bottom-right of TC box)
  const principalY = DIVIDER_TOP - MARGIN - 30
  text("Principal", innerRight - serifBold.widthOfTextAtSize("Principal", 12) - 8, principalY, serifBold, 12)

  // ===== DASHED CUT LINE =====
  dashedLine(MARGIN, PAGE_W - MARGIN, DIVIDER_TOP)

  // ===== CONDUCT CERTIFICATE BOX =====
  const ccTop = DIVIDER_TOP + 14
  const ccHeight = PAGE_H - ccTop - MARGIN
  rect(MARGIN, ccTop, PAGE_W - MARGIN * 2, ccHeight, 1.5)
  rect(MARGIN + 4, ccTop + 4, PAGE_W - (MARGIN + 4) * 2, ccHeight - 8, 0.75)

  if (logoImage) {
    const logoSize = 64
    page.drawImage(logoImage, {
      x: MARGIN + 18,
      y: PAGE_H - (ccTop + 16) - logoSize,
      width: logoSize,
      height: logoSize,
    })
  }

  centerText(settings.collegeName, ccTop + 20, serifBold, 19)
  centerText(
    settings.collegeAddress,
    ccTop + 52,
    serif,
    11,
  )

  const ccHeadingY = ccTop + 76
  centerText("Conduct Certificate", ccHeadingY, serifBoldItalic, 17)
  const ccHeadW = serifBoldItalic.widthOfTextAtSize("Conduct Certificate", 17)
  hLine(PAGE_W / 2 - ccHeadW / 2, PAGE_W / 2 + ccHeadW / 2, ccHeadingY + 22, 0.75)

  const ccRefY = ccHeadingY + 40
  text("Roll No.", innerLeft + 18, ccRefY, serifBold, 12)
  text(`: ${val(data.rollNo, "—")}`, innerLeft + 70, ccRefY, serifBold, 12)
  const ccNoLabel = `C.C. No. : ${val(data.ccNo, "—")}`
  text(ccNoLabel, innerRight - serifBold.widthOfTextAtSize(ccNoLabel, 12) - 18, ccRefY, serifBold, 12)

  // Paragraph
  const salutation = val(data.gender).toUpperCase().startsWith("F") ? "Selvi" : "Selvan"
  const possessive = val(data.gender).toUpperCase().startsWith("F") ? "Her" : "His"
  const branch = val(data.department, "Engineering")
  const fromTo = val(data.studyingDate) ||
    `${val(data.admissionDate, "—")} to ${val(data.leavingDate, "—")}`
  const character = val(data.character, "GOOD")

  const paragraph =
    `This is to certify that ${salutation}. ${val(data.studentName)} was a student of this Institution ` +
    `studying in ${branch} branch during the years from ${fromTo}. ` +
    `${possessive} conduct and character during this period were ${character}.`

  const paraLines = wrapText(paragraph, serifBoldItalic, 12.5, contentW - 36)
  let paraY = ccRefY + 30
  for (const ln of paraLines) {
    text(ln, innerLeft + 18, paraY, serifBoldItalic, 12.5)
    paraY += 22
  }

  // Date + Principal at bottom of conduct box
  const ccBottomY = ccTop + ccHeight - 34
  text(`Date   : ${val(data.issueDate, "—")}`, innerLeft + 18, ccBottomY, serifBold, 12)
  text("Principal", innerRight - serifBold.widthOfTextAtSize("Principal", 12) - 18, ccBottomY, serifBold, 12)

  return pdf.save()
}
