"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { LayoutDashboard, Car, ClipboardCheck, Users, Download, Menu, X, ChevronRight, ChevronDown, Check, Palette, type LucideIcon } from "lucide-react"

interface AdminSidebarProps {
  userName: string
  roleLabel: string
  isSuperAdmin: boolean
}

type ThemeId = "light" | "dark" | "blue" | "pink" | "green" | "yellow" | "orange"
const THEMES: { id: ThemeId; label: string; swatch: string }[] = [
  { id: "light", label: "Terang", swatch: "linear-gradient(135deg, #ffffff 50%, #E9EAEB 50%)" },
  { id: "dark", label: "Gelap", swatch: "#0a0a0a" },
  { id: "blue", label: "Biru", swatch: "#2563eb" },
  { id: "pink", label: "Pink", swatch: "#db2777" },
  { id: "green", label: "Hijau", swatch: "#16a34a" },
  { id: "yellow", label: "Kuning", swatch: "#eab308" },
  { id: "orange", label: "Oren", swatch: "#ea580c" },
]
/** Same logic as the pre-paint script in app/layout.tsx. */
function applyTheme(t: ThemeId) {
  const el = document.documentElement
  el.classList.toggle("dark", t === "dark")
  if (t === "light" || t === "dark") el.removeAttribute("data-accent")
  else el.setAttribute("data-accent", t)
}

type NavLink = { href: string; label: string; icon: LucideIcon }

export function AdminSidebar({ userName, roleLabel, isSuperAdmin }: AdminSidebarProps) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<ThemeId>("light")
  useEffect(() => {
    try { setTheme((localStorage.getItem("theme") as ThemeId) || "light") } catch {}
  }, [])
  function pickTheme(t: ThemeId) {
    setTheme(t)
    applyTheme(t)
    try { localStorage.setItem("theme", t) } catch {}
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
                    className={`flex items-center gap-3 rounded-full px-4 py-4 text-sm font-semibold transition duration-200 ${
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
        <ThemeMenu theme={theme} onPick={pickTheme} />
        <Link
          href="/admin/profile"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-full border border-[#E9EAEB] bg-[#FAFAFA] py-2 pl-2 pr-3 hover:bg-[#F5F5F7]"
        >
          <Image src="/avatar-admin.webp" alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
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

/** Compact theme dropdown; opens upward from the sidebar footer. */
function ThemeMenu({ theme, onPick }: { theme: ThemeId; onPick: (t: ThemeId) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", close)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold text-[#535862] hover:bg-[#F5F5F7] hover:text-[#181D27]"
      >
        <Palette size={18} />
        <span className="flex-1 text-left">Tema</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#717680]">
          <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: current.swatch }} />
          {current.label}
        </span>
        <ChevronDown size={14} className={`text-[#A4A7AE] transition duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Tema" className="glass-strong absolute bottom-full left-0 right-0 z-30 mb-2 rounded-lg border border-white/80 p-1.5">
          {THEMES.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                role="option"
                aria-selected={t.id === theme}
                onClick={() => { onPick(t.id); setOpen(false) }}
                className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium text-[#414651] hover:bg-[#F5F5F7]"
              >
                <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: t.swatch }} />
                <span className="flex-1 text-left">{t.label}</span>
                {t.id === theme && <Check size={14} className="text-[#181D27]" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
