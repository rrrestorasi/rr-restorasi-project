"use client"

import { useEffect, useState } from "react"
import { Check, Moon, Sun } from "lucide-react"
import { Section } from "@/components/admin/section"

type ThemeId = "light" | "dark" | "blue" | "pink" | "green" | "yellow" | "orange" | "purple"
type Option = { id: ThemeId; label: string; icon: React.ReactNode }

/** Bola gradasi: kilau terang di kiri atas, pekat di kanan bawah. */
const ball = (light: string, base: string, deep: string) => (
  <span className="h-9 w-9 shrink-0 rounded-full" style={{ background: `radial-gradient(circle at 28% 22%, ${light}, ${base} 58%, ${deep})` }} />
)
const MODES: Option[] = [
  { id: "light", label: "Terang", icon: <Sun size={20} /> },
  { id: "dark", label: "Gelap", icon: <Moon size={20} /> },
]
const COLORS: Option[] = [
  { id: "blue", label: "Biru", icon: ball("#93c5fd", "#2563eb", "#1e3a8a") },
  { id: "pink", label: "Pink", icon: ball("#fbcfe8", "#db2777", "#831843") },
  { id: "green", label: "Hijau", icon: ball("#bbf7d0", "#16a34a", "#14532d") },
  { id: "yellow", label: "Kuning", icon: ball("#fef08a", "#eab308", "#a16207") },
  { id: "orange", label: "Oren", icon: ball("#fed7aa", "#ea580c", "#7c2d12") },
  { id: "purple", label: "Ungu", icon: ball("#e9d5ff", "#7b2cbf", "#3b0764") }, // ungu BTS (borahae)
]

/** Same logic as the pre-paint script in app/layout.tsx. */
function applyTheme(t: ThemeId) {
  const el = document.documentElement
  el.classList.toggle("dark", t === "dark")
  if (t === "light" || t === "dark") el.removeAttribute("data-accent")
  else el.setAttribute("data-accent", t)
}

/** Pilihan tema di halaman Profil. Tersimpan per perangkat (localStorage). */
export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId | null>(null)
  useEffect(() => {
    let saved: ThemeId = "light"
    try { saved = (localStorage.getItem("theme") as ThemeId) || "light" } catch {}
    setTheme(saved)
  }, [])

  // Warna baru menyebar sebagai lingkaran dari pilihan yang diklik.
  function pick(t: ThemeId, el: HTMLElement) {
    setTheme(t)
    try { localStorage.setItem("theme", t) } catch {}
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return applyTheme(t)
    const box = el.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    doc.startViewTransition(() => applyTheme(t)).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 500, easing: "cubic-bezier(.2,0,0,1)", pseudoElement: "::view-transition-new(root)" },
      )
    }).catch(() => {}) // transisi dilewati (mis. ganti tema cepat berturut-turut); tema tetap terpasang
  }

  // Terang/Gelap dan warna adalah satu pilihan (satu grup radio), hanya ditampilkan di dua bagian.
  const option = (t: Option, shape: string) => (
    <label
      key={t.id}
      className={`flex cursor-pointer items-center gap-3 border border-[#E9EAEB] bg-white text-sm font-medium text-[#414651] shadow-sm hover:bg-zinc-50 has-checked:border-[var(--series-1)]! has-checked:font-semibold has-checked:text-[#181D27] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--series-1)] ${shape}`}
    >
      <input
        type="radio"
        name="theme"
        value={t.id}
        checked={theme === t.id}
        onChange={(e) => pick(t.id, e.currentTarget.parentElement!)}
        className="sr-only"
      />
      {t.icon}
      <span className="min-w-0 flex-1 truncate">{t.label}</span>
      {theme === t.id && <Check size={16} className="shrink-0 text-[var(--series-1)]" />}
    </label>
  )

  return (
    <>
      <Section title="Mode Tampilan" hint="Terang atau gelap. Berlaku di perangkat ini saja.">
        <div className="grid grid-cols-2 gap-3">{MODES.map((t) => option(t, "rounded-xl px-4 py-4"))}</div>
      </Section>
      <Section title="Tema Warna" hint="Mode terang dengan warna pilihan untuk tombol, latar, dan grafik.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-6">{COLORS.map((t) => option(t, "rounded-full py-2.5 pl-3 pr-5"))}</div>
      </Section>
    </>
  )
}
