"use client"

import { useEffect, useState } from "react"

type ThemeId = "light" | "dark" | "blue" | "pink" | "green" | "yellow" | "orange" | "purple"
const THEMES: { id: ThemeId; label: string; swatch: string }[] = [
  { id: "light", label: "Terang", swatch: "linear-gradient(135deg, #ffffff 50%, #E9EAEB 50%)" },
  { id: "dark", label: "Gelap", swatch: "#0a0a0a" },
  { id: "blue", label: "Biru", swatch: "#2563eb" },
  { id: "pink", label: "Pink", swatch: "#db2777" },
  { id: "green", label: "Hijau", swatch: "#16a34a" },
  { id: "yellow", label: "Kuning", swatch: "#eab308" },
  { id: "orange", label: "Oren", swatch: "#ea580c" },
  { id: "purple", label: "Ungu", swatch: "#7b2cbf" }, // ungu BTS (borahae)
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

  return (
    <fieldset className="flex max-w-xs items-center justify-between">
      <legend className="sr-only">Tema</legend>
      {THEMES.map((t) => (
        <label
          key={t.id}
          title={t.label}
          className="h-8 w-8 shrink-0 xl:h-7 xl:w-7 2xl:h-8 2xl:w-8 cursor-pointer rounded-full border border-[#98A2B3]/50 outline-offset-2 transition-transform hover:scale-110 has-checked:outline-2 has-focus-visible:outline-4"
          // Terang/Gelap: cincin abu supaya terlihat di latar putih maupun hitam
          style={{ background: t.swatch, outlineColor: t.id === "light" || t.id === "dark" ? "#98A2B3" : t.swatch }}
        >
          <input
            type="radio"
            name="theme"
            value={t.id}
            aria-label={t.label}
            checked={theme === t.id}
            onChange={(e) => pick(t.id, e.currentTarget.parentElement!)}
            className="sr-only"
          />
        </label>
      ))}
    </fieldset>
  )
}
