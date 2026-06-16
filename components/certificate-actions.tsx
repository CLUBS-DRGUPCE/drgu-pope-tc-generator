"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { FileText, Download, Printer, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function CertificateActions({
  studentId,
  variant = "full",
}: {
  studentId: string
  variant?: "full" | "compact"
}) {
  const router = useRouter()
  const [downloading, setDownloading] = useState(false)
  const [printing, setPrinting] = useState(false)

  async function fetchPdf(log: boolean): Promise<Blob | null> {
    const res = await fetch(`/api/certificate?id=${studentId}${log ? "&log=true" : ""}`)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast.error(data.error ?? "Failed to generate certificate.")
      return null
    }
    return res.blob()
  }

  async function handleDownload() {
    setDownloading(true)
    try {
      const blob = await fetchPdf(true)
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `TC-${studentId}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success("Certificate downloaded and logged.")
      router.refresh()
    } finally {
      setDownloading(false)
    }
  }

  async function handlePrint() {
    setPrinting(true)
    try {
      const blob = await fetchPdf(true)
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const win = window.open(url)
      if (win) {
        win.addEventListener("load", () => win.print())
      }
      toast.success("Certificate ready to print.")
      router.refresh()
    } finally {
      setPrinting(false)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => router.push(`/generate?id=${studentId}`)}>
        <FileText className="mr-2 h-4 w-4" /> Preview &amp; Generate
      </Button>
      <Button variant="secondary" onClick={handleDownload} disabled={downloading}>
        {downloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
        Download PDF
      </Button>
      <Button variant="outline" onClick={handlePrint} disabled={printing}>
        {printing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
        Print
      </Button>
    </div>
  )
}
