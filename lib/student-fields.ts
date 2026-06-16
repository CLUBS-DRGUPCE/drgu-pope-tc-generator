export type StudentFieldKey =
  | "tcNo"
  | "rollNo"
  | "admissionNo"
  | "studentName"
  | "fatherName"
  | "nationality"
  | "religion"
  | "community"
  | "subcaste"
  | "gender"
  | "dob"
  | "dobWords"
  | "admissionDate"
  | "courseAdmitted"
  | "courseStudied"
  | "promotionStatus"
  | "leavingDate"
  | "issueDate"
  | "umisId"
  | "emisId"
  | "ccNo"
  | "department"
  | "studyingDate"
  | "character"

export interface StudentFieldDef {
  key: StudentFieldKey
  label: string
  /** Accepted column header aliases in the Excel sheet (lowercased, alnum only). */
  aliases: string[]
  required?: boolean
}

/**
 * Canonical field definitions. The `aliases` are matched against Excel headers
 * after normalizing (lowercase, strip non-alphanumeric) so the import is forgiving
 * about spacing, punctuation and casing.
 */
export const STUDENT_FIELDS: StudentFieldDef[] = [
  { key: "tcNo", label: "T.C. No", aliases: ["tcno", "tcnumber", "transfercertificateno"] },
  { key: "rollNo", label: "Roll No", aliases: ["rollno", "rollnumber", "regno", "registerno"], required: true },
  { key: "admissionNo", label: "Admission No", aliases: ["admissionno", "admno", "admissionnumber"] },
  { key: "studentName", label: "Name of the Student", aliases: ["studentname", "name", "nameofthestudent", "studentsname"], required: true },
  { key: "fatherName", label: "Father / Guardian", aliases: ["fathername", "fathersname", "guardian", "guardianname", "nameofthefatherguardian", "fatherguardian"] },
  { key: "nationality", label: "Nationality", aliases: ["nationality"] },
  { key: "religion", label: "Religion", aliases: ["religion"] },
  { key: "community", label: "Community", aliases: ["community"] },
  { key: "subcaste", label: "Subcaste", aliases: ["subcaste", "caste", "communityandsubcaste"] },
  { key: "gender", label: "Sex", aliases: ["gender", "sex"] },
  { key: "dob", label: "Date of Birth", aliases: ["dob", "dateofbirth", "birthdate"] },
  { key: "dobWords", label: "Date of Birth (in words)", aliases: ["dobwords", "dateofbirthinwords", "dobinwords"] },
  { key: "admissionDate", label: "Date of Admission", aliases: ["admissiondate", "dateofadmission", "doa"] },
  { key: "courseAdmitted", label: "Course Admitted", aliases: ["courseadmitted", "classandcourseinwhichthestudentwasadmitted", "courseadmittedin"] },
  { key: "courseStudied", label: "Course Studied (on leaving)", aliases: ["coursestudied", "classandcoursestudiedatthetimeofleaving", "courseatleaving"] },
  { key: "promotionStatus", label: "Qualified for Promotion", aliases: ["promotionstatus", "whetherqualifiedforpromotion", "qualifiedforpromotion", "promotion"] },
  { key: "leavingDate", label: "Date of Leaving", aliases: ["leavingdate", "dateofleaving", "dol"] },
  { key: "issueDate", label: "Date of Issue", aliases: ["issuedate", "dateofissue", "dateofissueoftransfercertificate"] },
  { key: "umisId", label: "UMIS ID", aliases: ["umisid", "umis"] },
  { key: "emisId", label: "EMIS ID", aliases: ["emisid", "emis"] },
  { key: "ccNo", label: "C.C. No", aliases: ["ccno", "conductcertificateno", "ccnumber"] },
  { key: "department", label: "Department", aliases: ["department", "dept", "branch"] },
  { key: "studyingDate", label: "Studying Period", aliases: ["studyingdate", "studyingperiod", "period"] },
  { key: "character", label: "Conduct & Character", aliases: ["character", "conduct", "conductandcharacter"] },
]

export function normalizeHeader(header: string): string {
  return String(header).toLowerCase().replace(/[^a-z0-9]/g, "")
}

/** Build a map from normalized excel header -> field key. */
export function buildHeaderMap(headers: string[]): Map<number, StudentFieldKey> {
  const map = new Map<number, StudentFieldKey>()
  headers.forEach((header, index) => {
    const norm = normalizeHeader(header)
    if (!norm) return
    const match = STUDENT_FIELDS.find((f) => f.aliases.includes(norm) || f.key.toLowerCase() === norm)
    if (match) map.set(index, match.key)
  })
  return map
}

export const REQUIRED_FIELDS = STUDENT_FIELDS.filter((f) => f.required).map((f) => f.key)
