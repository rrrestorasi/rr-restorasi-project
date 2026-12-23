"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { LayoutDashboard, Car, ClipboardCheck, Users, Download,  ChevronRight, ChevronDown, Check, Palette, PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react"

interface AdminSidebarProps {
  userName: string
  roleLabel: string
  isSuperAdmin: boolean
  /** From the "sidebar" cookie, so the server renders the right width (no flash on reload). */
  defaultCollapsed?: boolean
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

export function AdminSidebar({ userName, roleLabel, isSuperAdmin, defaultCollapsed = false }: AdminSidebarProps) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<ThemeId>("light")
  // Desktop/iPad sidebar collapsed to icons only; remembered in a cookie.
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  useEffect(() => {
    try { setTheme((localStorage.getItem("theme") as ThemeId) || "light") } catch {}
  }, [])
  // Ciut/lebar tanpa menganimasikan lebar elemen di alur halaman (itu memicu reflow seluruh dashboard
  // tiap frame). Lebar kolom berubah sekali; panel sidebar (absolute) beranimasi lebar, dan <main>
  // digeser pakai transform (FLIP) — murah, dikerjakan GPU.
  const flipFrom = useRef<number | null>(null)
  useLayoutEffect(() => {
    const from = flipFrom.current
    flipFrom.current = null
    const main = document.querySelector<HTMLElement>(".admin-shell > main")
    if (from === null || !main || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const dx = from - main.getBoundingClientRect().left
    if (dx) main.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,0,0,1)" })
  }, [collapsed])
  // Panel hanya memotong isinya selama animasi — kalau tidak, dropdown tema ikut terpotong saat ciut.
  const [sliding, setSliding] = useState(false)
  const slideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  function toggleCollapsed() {
    setSliding(true)
    clearTimeout(slideTimer.current)
    slideTimer.current = setTimeout(() => setSliding(false), 350)
    const next = !collapsed
    flipFrom.current = document.querySelector(".admin-shell > main")?.getBoundingClientRect().left ?? null
    setCollapsed(next)
    document.cookie = `sidebar=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`
  }
  // Titik klik terakhir, jadi pusat lingkaran saat ganti tema.
  const tap = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const down = (e: PointerEvent) => { tap.current = { x: e.clientX, y: e.clientY } }
    document.addEventListener("pointerdown", down, { passive: true })
    return () => document.removeEventListener("pointerdown", down)
  }, [])
  function pickTheme(t: ThemeId) {
    setTheme(t)
    try { localStorage.setItem("theme", t) } catch {}
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return applyTheme(t)
    const { x, y } = tap.current
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    doc.startViewTransition(() => applyTheme(t)).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 500, easing: "cubic-bezier(.2,0,0,1)", pseudoElement: "::view-transition-new(root)" },
      )
    })
  }
  const pathname = usePathname()

  // Header HP sembunyi saat scroll ke bawah, muncul saat scroll ke atas.
  const [hideHeader, setHideHeader] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setHideHeader(y > last && y > 80)
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Drawer ikut jari saat digeser ke kiri; lepas > 70px atau cepat = tutup.
  const drag = useRef<{ x: number; t: number; dx: number } | null>(null)
  function onDrawerTouchStart(e: React.TouchEvent<HTMLElement>) {
    drag.current = { x: e.touches[0].clientX, t: e.timeStamp, dx: 0 }
    e.currentTarget.style.transition = "none"
  }
  function onDrawerTouchMove(e: React.TouchEvent<HTMLElement>) {
    if (!drag.current) return
    drag.current.dx = Math.min(0, e.touches[0].clientX - drag.current.x)
    e.currentTarget.style.translate = `${drag.current.dx}px 0`
  }
  function onDrawerTouchEnd(e: React.TouchEvent<HTMLElement>) {
    const d = drag.current
    drag.current = null
    e.currentTarget.style.transition = ""
    e.currentTarget.style.translate = ""
    if (d && (d.dx < -90 || (d.dx < -40 && d.dx / Math.max(1, e.timeStamp - d.t) < -0.5))) setOpen(false)
  }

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

  const renderNav = (compact: boolean) => (
    <div className="flex h-full flex-col">
      {/* Struktur sama untuk lebar & ciut — hanya lebar/opacity yang beranimasi, ikon tidak melompat */}
      <div className="flex h-16 items-center justify-between pl-[21px] pr-[21px] lg:pr-3 [[data-compact=true]_&]:pr-[21px]">
        <Link href="/admin/dashboard" onClick={() => setOpen(false)} tabIndex={compact ? -1 : undefined} aria-hidden={compact || undefined} className="sb-label sb-logo block w-[124px] shrink overflow-hidden">
          <Image src="/logo.png" alt="RR Restorasi" width={124} height={32} priority className="max-w-none" />
        </Link>
        <button
          onClick={toggleCollapsed}
          aria-label={compact ? "Lebarkan sidebar" : "Ciutkan sidebar"}
          title={compact ? "Lebarkan sidebar" : "Ciutkan sidebar"}
          className="hidden rounded-lg p-2 text-[#717680] hover:bg-[#F5F5F7] hover:text-[#181D27] lg:block"
        >
          <span className="relative block h-[18px] w-[18px]">
            <PanelLeftClose size={18} className={`absolute inset-0 transition duration-300 ease-[cubic-bezier(.2,0,0,1)] ${compact ? "rotate-180 scale-50 opacity-0" : ""}`} />
            <PanelLeftOpen size={18} className={`absolute inset-0 transition duration-300 ease-[cubic-bezier(.2,0,0,1)] ${compact ? "" : "-rotate-180 scale-50 opacity-0"}`} />
          </span>
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pt-3">
        {groups.map((g) => (
          <div key={g.title || "main"}>
            {g.title && (
              <div className="relative h-4">
                <p className="sb-label overflow-hidden whitespace-nowrap px-3 text-[11px] font-semibold uppercase tracking-widest text-[#A4A7AE]">{g.title}</p>
                <hr className="sb-rule absolute inset-x-2 top-2 border-[#E9EAEB]" />
              </div>
            )}
            <div className={`space-y-1 ${g.title ? "mt-2" : ""}`}>
              {g.links.map(({ href, label, icon: Icon }) => {
                const active = isActive(href)
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    title={compact ? label : undefined}
                    aria-label={compact ? label : undefined}
                    className={`flex items-center gap-3 overflow-hidden rounded-full py-4 pl-[17px] pr-4 text-sm font-semibold transition-colors duration-200 ${
                      active
                        ? "bg-[#181D27] text-white"
                        : "text-[#535862] hover:bg-[#F5F5F7] hover:text-[#181D27]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={2} className="shrink-0" />
                    <span className="sb-label whitespace-nowrap">{label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 p-3">
        <ThemeMenu theme={theme} onPick={pickTheme} compact={compact} />
        <Link
          href="/admin/profile"
          onClick={() => setOpen(false)}
          title={compact ? userName : undefined}
          className={`flex items-center gap-3 overflow-hidden rounded-full border border-[#E9EAEB] bg-[#FAFAFA] h-[52px] shrink-0 p-[7px] pr-3 transition-[width] duration-300 ease-[cubic-bezier(.2,0,0,1)] hover:bg-[#F5F5F7] ${compact ? "w-[52px]" : "w-full"}`}
        >
          <Image src="/avatar-admin.webp" alt={compact ? userName : ""} width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <div className="sb-label min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#181D27]">{userName}</p>
            <p className="truncate text-xs text-[#717680]">{roleLabel}</p>
          </div>
          <ChevronRight size={16} className="sb-label shrink-0 text-[#A4A7AE]" />
        </Link>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile top bar */}
      <header data-hide={hideHeader && !open} className="mobile-header sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/60 glass-strong px-4 lg:hidden print:hidden">
        <Link href="/admin/dashboard">
          <Image src="/logo.png" alt="RR Restorasi" width={110} height={28} priority />
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="burger rounded-lg p-2.5 text-[#414651] hover:bg-[#F6F6F6]"
          aria-label="Buka menu"
          aria-expanded={open}
        >
          <span /><span /><span />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside data-compact={collapsed} className={`sticky top-0 z-30 hidden h-dvh shrink-0 lg:block print:hidden ${collapsed ? "w-[76px]" : "w-60"}`}>
        <div className={`absolute inset-y-0 left-0 whitespace-nowrap border-r ${sliding ? "overflow-hidden" : ""} border-white/60 glass transition-[width] duration-300 ease-[cubic-bezier(.2,0,0,1)] ${collapsed ? "w-[76px]" : "w-60"}`}>
          {renderNav(collapsed)}
        </div>
      </aside>

      {/* Mobile drawer: selalu ter-mount, buka/tutup pakai transition supaya bisa disela di tengah animasi */}
      <div className={`fixed inset-0 z-50 lg:hidden print:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
        <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside onTouchStart={onDrawerTouchStart} onTouchMove={onDrawerTouchMove} onTouchEnd={onDrawerTouchEnd} onTouchCancel={onDrawerTouchEnd} className={`absolute inset-y-0 left-0 w-72 glass-strong transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <button
            onClick={() => setOpen(false)}
            className="burger absolute right-3 top-5 rounded-lg p-2.5 text-[#414651] hover:bg-[#F6F6F6]"
            aria-label="Tutup menu"
            aria-expanded={open}
          >
            <span /><span /><span />
          </button>
          {renderNav(false)}
        </aside>
      </div>
    </>
  )
}

/** Compact theme dropdown; opens upward from the sidebar footer. */
function ThemeMenu({ theme, onPick, compact }: { theme: ThemeId; onPick: (t: ThemeId) => void; compact?: boolean }) {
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
        aria-label={compact ? `Tema: ${current.label}` : undefined}
        title={compact ? `Tema: ${current.label}` : undefined}
        className="flex w-full items-center gap-3 overflow-hidden rounded-full py-3 pl-[17px] pr-4 text-sm font-semibold text-[#535862] hover:bg-[#F5F5F7] hover:text-[#181D27]"
      >
        <Palette size={18} className="shrink-0" />
        <span className="sb-label flex flex-1 items-center gap-1.5 whitespace-nowrap">
          <span className="flex-1 text-left">Tema</span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#717680]">
            <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: current.swatch }} />
            {current.label}
          </span>
          <ChevronDown size={14} className={`text-[#A4A7AE] transition duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
        <ul role="listbox" aria-label="Tema" data-open={open} className={`dropdown absolute bg-white bottom-full left-0 z-30 mb-2 rounded-lg border border-[#E9EAEB] p-1.5 ${compact ? "w-44" : "right-0"}`}>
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
    </div>
  )
}
