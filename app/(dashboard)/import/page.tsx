"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, Loader2, Download } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { STUDENT_FIELDS } from "@/lib/student-fields"

interface ImportResult {
  totalRows: number
  validRecords: number
  inserted: number
  updated: number
  skipped: number
  duplicatesInDatabase: number
  duplicatesInFile: number
  errorCount: number
  errors: { row: number; message: string }[]
  recognizedColumns: string[]
}

export default function ImportPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<"upsert" | "skip">("upsert")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [dragOver, setDragOver] = useState(false)

  function pickFile(f: File | null) {
    if (!f) return
    if (!/\.xlsx?$/i.test(f.name)) {
      toast.error("Please select a .xlsx or .xls file.")
      return
    }
    setFile(f)
    setResult(null)
  }

  async function handleImport() {
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("mode", mode)
      const res = await fetch("/api/import", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? "Import failed.")
        return
      }
      setResult(data)
      toast.success(`Imported ${data.inserted} new and updated ${data.updated} records.`)
      router.refresh()
    } catch (e) {
      toast.error("Something went wrong while importing.")
    } finally {
      setLoading(false)
    }
  }

  function downloadTemplate() {
    const headers = STUDENT_FIELDS.map((f) => f.label)
    const csv = headers.join(",") + "\n"
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "tc-student-template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Import Excel</h1>
        <p className="text-sm text-muted-foreground">
          Upload an Excel sheet of student records. Headers are matched automatically and duplicates are detected by Roll No.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Upload File</CardTitle>
            <CardDescription>Supported format: .xlsx (first sheet is used)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOver(false)
                pickFile(e.dataTransfer.files?.[0] ?? null)
              }}
              className={`flex w-full flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragOver ? "border-primary bg-secondary" : "border-border bg-muted/30 hover:bg-muted/50"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <Upload className="h-6 w-6" />
              </span>
              {file ? (
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FileSpreadsheet className="h-4 w-4 text-primary" />
                  {file.name}
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Click to browse or drag & drop</p>
                  <p className="text-xs text-muted-foreground">Excel spreadsheet (.xlsx / .xls)</p>
                </div>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-foreground">On duplicate Roll No:</span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "upsert" ? "default" : "outline"}
                  onClick={() => setMode("upsert")}
                >
                  Update existing
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "skip" ? "default" : "outline"}
                  onClick={() => setMode("skip")}
                >
                  Skip
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={handleImport} disabled={!file || loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" /> Import Records
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" /> Download Template
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recognized Columns</CardTitle>
            <CardDescription>These headers are matched automatically.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {STUDENT_FIELDS.map((f) => (
                <Badge key={f.key} variant="secondary" className="font-normal">
                  {f.label}
                  {f.required ? <span className="ml-1 text-destructive">*</span> : null}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              <span className="text-destructive">*</span> Required. Roll No is used as the unique key.
            </p>
          </CardContent>
        </Card>
      </div>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-5 w-5 text-primary" /> Import Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <Stat label="Total Rows" value={result.totalRows} />
              <Stat label="Valid" value={result.validRecords} />
              <Stat label="Inserted" value={result.inserted} accent />
              <Stat label="Updated" value={result.updated} />
              <Stat label="Skipped" value={result.skipped} />
              <Stat label="Errors" value={result.errorCount} danger={result.errorCount > 0} />
            </div>

            {result.errors.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <AlertTriangle className="h-4 w-4 text-destructive" /> Validation Issues
                </p>
                <div className="max-h-64 overflow-auto rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-20">Row</TableHead>
                        <TableHead>Message</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.errors.map((e, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-mono text-xs">{e.row}</TableCell>
                          <TableCell className="text-sm">{e.message}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <Button onClick={() => router.push("/students")} variant="secondary">
              View Students
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Stat({
  label,
  value,
  accent,
  danger,
}: {
  label: string
  value: number
  accent?: boolean
  danger?: boolean
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-xl font-semibold ${
          danger ? "text-destructive" : accent ? "text-primary" : "text-foreground"
        }`}
      >
        {value.toLocaleString()}
      </p>
    </div>
  )
}
