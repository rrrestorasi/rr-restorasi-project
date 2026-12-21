"use client"

import { useEffect, useRef, useState } from "react"
import { Info } from "lucide-react"

/** Tombol (i) dengan tooltip: hover di desktop, tap untuk buka/tutup di HP/iPad. */
export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [open])
  return (
    <span ref={box} className="group ml-auto">
      <button type="button" aria-label={`Info ${label}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="-m-1.5 rounded-full p-2 text-[#A4A7AE] hover:text-[#414651] focus:text-[#414651] focus:outline-none">
        <Info size={14} />
      </button>
      <span role="tooltip" className={`pointer-events-none absolute inset-x-3 top-12 z-20 rounded-lg border border-[#E9EAEB] bg-white px-3 py-2 text-xs leading-relaxed text-[#414651] transition duration-150 group-hover:opacity-100 ${open ? "opacity-100" : "opacity-0"}`}>
        {children}
      </span>
    </span>
  )
}
