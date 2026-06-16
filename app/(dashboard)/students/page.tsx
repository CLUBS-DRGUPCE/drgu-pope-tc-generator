import Link from "next/link"
import { Users } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StudentsFilter } from "@/components/students-filter"
import { StudentRowActions } from "@/components/student-row-actions"
import { getStudents, getDepartments } from "@/lib/queries"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ q?: string; department?: string; page?: string }>
}

export default async function StudentsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1)
  const pageSize = 10

  const [{ items, total, totalPages }, departments] = await Promise.all([
    getStudents({ q: params.q, department: params.department, page, pageSize }),
    getDepartments(),
  ])

  function pageHref(p: number) {
    const sp = new URLSearchParams()
    if (params.q) sp.set("q", params.q)
    if (params.department) sp.set("department", params.department)
    sp.set("page", String(p))
    return `/students?${sp.toString()}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Students</h1>
        <p className="text-sm text-muted-foreground">
          {total.toLocaleString()} {total === 1 ? "record" : "records"} in the database
        </p>
      </div>

      <StudentsFilter departments={departments} />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead className="hidden md:table-cell">Department</TableHead>
                  <TableHead className="hidden sm:table-cell">Admission No</TableHead>
                  <TableHead className="hidden sm:table-cell">T.C. No</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                        <Users className="h-8 w-8 text-muted-foreground/50" />
                        <p className="text-sm text-muted-foreground">No students found.</p>
                        <Button asChild variant="secondary" size="sm" className="mt-2">
                          <Link href="/import">Import Records</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-sm font-medium">{s.rollNo}</TableCell>
                      <TableCell>
                        <Link href={`/students/${s.id}`} className="font-medium hover:underline">
                          {s.studentName}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {s.department ?? "—"}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm">{s.admissionNo ?? "—"}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {s.tcNo ? <Badge variant="secondary">{s.tcNo}</Badge> : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <StudentRowActions id={s.id} name={s.studentName} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm" disabled={page <= 1}>
              <Link href={pageHref(page - 1)} aria-disabled={page <= 1}>
                Previous
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" disabled={page >= totalPages}>
              <Link href={pageHref(page + 1)} aria-disabled={page >= totalPages}>
                Next
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
