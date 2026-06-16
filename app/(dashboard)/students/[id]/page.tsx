import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CertificateActions } from "@/components/certificate-actions"
import { getStudentById } from "@/lib/queries"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ id: string }>
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{value && value.trim() ? value : "—"}</dd>
    </div>
  )
}

export default async function StudentDetailPage({ params }: PageProps) {
  const { id } = await params
  const student = await getStudentById(id)
  if (!student) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/students">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Students
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{student.studentName}</h1>
            <Badge variant="secondary" className="font-mono">{student.rollNo}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{student.department ?? "Department not set"}</p>
        </div>
        <CertificateActions studentId={student.id} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Field label="Student Name" value={student.studentName} />
              <Field label="Father / Guardian" value={student.fatherName} />
              <Field label="Sex" value={student.gender} />
              <Field label="Nationality" value={student.nationality} />
              <Field label="Religion" value={student.religion} />
              <Field label="Community" value={student.community} />
              <Field label="Subcaste" value={student.subcaste} />
              <Field label="Date of Birth" value={student.dob} />
              <div className="col-span-2">
                <Field label="Date of Birth (in words)" value={student.dobWords} />
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Academic Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Field label="Roll No" value={student.rollNo} />
              <Field label="Admission No" value={student.admissionNo} />
              <Field label="Department" value={student.department} />
              <Field label="Date of Admission" value={student.admissionDate} />
              <div className="col-span-2">
                <Field label="Course Admitted" value={student.courseAdmitted} />
              </div>
              <div className="col-span-2">
                <Field label="Course Studied (on leaving)" value={student.courseStudied} />
              </div>
              <Field label="Qualified for Promotion" value={student.promotionStatus} />
              <Field label="Conduct & Character" value={student.character} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Certificate Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Field label="T.C. No" value={student.tcNo} />
              <Field label="C.C. No" value={student.ccNo} />
              <Field label="Date of Leaving" value={student.leavingDate} />
              <Field label="Date of Issue" value={student.issueDate} />
              <div className="col-span-2">
                <Field label="Studying Period" value={student.studyingDate} />
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Government IDs</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Field label="UMIS ID" value={student.umisId} />
              <Field label="EMIS ID" value={student.emisId} />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
