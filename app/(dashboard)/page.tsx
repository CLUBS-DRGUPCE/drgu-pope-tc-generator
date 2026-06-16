import Link from "next/link"
import { Users, FileCheck2, CalendarClock, Upload, ArrowRight, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getDashboardStats } from "@/lib/queries"

export const dynamic = "force-dynamic"

function formatDate(d: Date | null) {
  if (!d) return "—"
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function formatDateTime(d: Date) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  const cards = [
    {
      title: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      icon: Users,
      hint: "Records in database",
    },
    {
      title: "Certificates Generated",
      value: stats.totalCerts.toLocaleString(),
      icon: FileCheck2,
      hint: "All-time issued",
    },
    {
      title: "Today's Certificates",
      value: stats.todayCerts.toLocaleString(),
      icon: FileText,
      hint: "Generated today",
    },
    {
      title: "Last Import Date",
      value: formatDate(stats.lastImportDate),
      icon: CalendarClock,
      hint: "Most recent record",
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-pretty text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          DR.G.U.POPE College of Engineering — Certificate Management System
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                  <Icon className="h-4.5 w-4.5" size={18} />
                </span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">{card.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-between">
              <Link href="/import">
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Import Excel Records
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <Link href="/students">
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4" /> Browse Students
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <Link href="/generate">
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Generate Certificate
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Certificates</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/logs">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <FileCheck2 className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No certificates generated yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {stats.recentLogs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{log.studentName}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.rollNo}
                        {log.tcNo ? ` · T.C. ${log.tcNo}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="hidden sm:inline-flex">
                        {formatDateTime(log.generatedAt)}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
