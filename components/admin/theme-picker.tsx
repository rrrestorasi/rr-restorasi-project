"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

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

/** Kartu pilihan tema di halaman Profil. Tersimpan per perangkat (localStorage). */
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

  return (
    <fieldset className="rounded-lg border border-[#E9EAEB] glass p-5 lg:p-6">
      <legend className="float-left w-full text-base font-semibold text-[#181D27]">Tema</legend>
      <p className="clear-both pt-1 text-sm text-[#535862]">Warna tampilan dashboard di perangkat ini.</p>
      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {THEMES.map((t) => (
          <label
            key={t.id}
            className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-[#E9EAEB] px-1 py-3 text-xs font-medium text-[#414651] hover:bg-zinc-50 has-checked:border-[var(--btn-2,#2563eb)]! has-focus-visible:ring-2 has-focus-visible:ring-[var(--btn-2,#2563eb)]"
          >
            <input
              type="radio"
              name="theme"
              value={t.id}
              checked={theme === t.id}
              onChange={(e) => pick(t.id, e.currentTarget.parentElement!)}
              className="sr-only"
            />
            <span className="grid h-8 w-8 place-items-center rounded-full border border-[#D5D7DA]" style={{ background: t.swatch }}>
              {theme === t.id && <Check size={16} strokeWidth={3} color={t.id === "light" ? "#181D27" : "#fff"} />}
            </span>
            {t.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
