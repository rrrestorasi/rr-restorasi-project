"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { LayoutDashboard, Car, ClipboardCheck, Users, Download, Menu, X, ChevronRight, Moon, Sun, type LucideIcon } from "lucide-react"

interface AdminSidebarProps {
  userName: string
  roleLabel: string
  isSuperAdmin: boolean
}

type NavLink = { href: string; label: string; icon: LucideIcon }

export function AdminSidebar({ userName, roleLabel, isSuperAdmin }: AdminSidebarProps) {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), [])
  function toggleDark() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    try { localStorage.setItem("theme", next ? "dark" : "light") } catch {}
  }
  const pathname = usePathname()

  const groups: { title: string; links: NavLink[] }[] = [
    {
      title: "",
      links: [
        { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/admin/units", label: "Unit Kendaraan", icon: Car },
        { href: "/admin/receipts", label: "Tanda Terima", icon: ClipboardCheck },
      ],
    },
    ...(isSuperAdmin
      ? [{
          title: "Workspace",
          links: [
            { href: "/admin/users", label: "Kelola Admin", icon: Users },
            { href: "/admin/export", label: "Export CSV", icon: Download },
          ],
        }]
      : []),
  ]

  function isActive(href: string) {
    if (href === "/admin/dashboard") return pathname === "/admin/dashboard" || pathname === "/admin"
    return pathname.startsWith(href)
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/admin/dashboard" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="RR Restorasi" width={124} height={32} priority />
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pt-3">
        {groups.map((g) => (
          <div key={g.title || "main"}>
            {g.title && <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-[#A4A7AE]">{g.title}</p>}
            <div className={`space-y-1 ${g.title ? "mt-2" : ""}`}>
              {g.links.map(({ href, label, icon: Icon }) => {
                const active = isActive(href)
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-semibold transition duration-200 ${
                      active
                        ? "bg-[#181D27] text-white"
                        : "text-[#535862] hover:bg-[#F5F5F7] hover:text-[#181D27]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={2} />
                    {label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 p-3">
        <button
          type="button"
          onClick={toggleDark}
          role="switch"
          aria-checked={dark}
          className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-sm font-semibold text-[#535862] hover:bg-[#F5F5F7] hover:text-[#181D27]"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          <span className="flex-1 text-left">Mode gelap</span>
          <span className={`relative h-5 w-9 rounded-full transition duration-200 ${dark ? "bg-[#6250d6]" : "bg-[#D5D7DA]"}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#fff] transition-all duration-200 ${dark ? "left-[18px]" : "left-0.5"}`} />
          </span>
        </button>
        <Link
          href="/admin/profile"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-full border border-[#E9EAEB] bg-[#FAFAFA] py-2 pl-2 pr-3 hover:bg-[#F5F5F7]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9EAEB] text-sm font-bold text-[#344054]">
            {userName.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#181D27]">{userName}</p>
            <p className="truncate text-xs text-[#717680]">{roleLabel}</p>
          </div>
          <ChevronRight size={16} className="text-[#A4A7AE]" />
        </Link>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/60 glass-strong px-4 lg:hidden print:hidden">
        <Link href="/admin/dashboard">
          <Image src="/logo.png" alt="RR Restorasi" width={110} height={28} priority />
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-[#414651] hover:bg-[#F6F6F6]"
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-white/60 glass lg:block print:hidden">
        {nav}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 glass-strong">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-2 text-[#414651] hover:bg-[#F6F6F6]"
              aria-label="Tutup menu"
            >
              <X size={20} />
            </button>
            {nav}
          </aside>
        </div>
      )}
    </>
  )
}
