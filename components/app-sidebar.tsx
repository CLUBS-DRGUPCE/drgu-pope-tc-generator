"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Upload,
  FileText,
  ScrollText,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Students", href: "/students", icon: Users },
  { title: "Import Excel", href: "/import", icon: Upload },
  { title: "Generate Certificate", href: "/generate", icon: FileText },
  { title: "Certificate Log", href: "/logs", icon: ScrollText },
  { title: "Settings", href: "/settings", icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
          <Image
            src="/college-logo.png"
            alt="DR.G.U.POPE College of Engineering seal"
            width={44}
            height={44}
            className="h-11 w-11 object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight text-white">DR.G.U.POPE</p>
          <p className="truncate text-xs text-sidebar-foreground/70">TC Generator</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-white",
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" size={18} />
              <span>{item.title}</span>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border px-5 py-4">
        <p className="text-xs leading-relaxed text-sidebar-foreground/60">
          Pope Nagar, Sawyerpuram
          <br />
          Thoothukudi District &ndash; 628251
        </p>
      </div>
    </aside>
  )
}
