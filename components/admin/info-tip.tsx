"use client"

import { useEffect, useRef, useState } from "react"
import { Info } from "lucide-react"
import { Sheet } from "@/components/admin/sheet"

/** Tombol (i): tooltip saat hover di desktop / tap di iPad, bottom sheet di HP. */
export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState<false | "tip" | "sheet">(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (open !== "tip") return
    const close = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [open])
  return (
    <span ref={box} className="group ml-auto">
      <button type="button" aria-label={`Info ${label}`} aria-expanded={!!open} onClick={() => setOpen((o) => !o && (innerWidth < 640 ? "sheet" : "tip"))}
        className="-m-1.5 rounded-full p-2 text-[#A4A7AE] hover:text-[#414651] focus:text-[#414651] focus:outline-none">
        <Info size={14} />
      </button>
      <span role="tooltip" className={`pointer-events-none absolute inset-x-3 top-12 z-20 hidden rounded-lg border border-[#E9EAEB] bg-white px-3 py-2 text-xs leading-relaxed text-[#414651] transition duration-150 group-hover:opacity-100 sm:block ${open ? "opacity-100" : "opacity-0"}`}>
        {children}
      </span>
      {open === "sheet" && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          <div className="mt-2 text-sm leading-relaxed text-[#414651]">{children}</div>
        </Sheet>
      )}
    </span>
  )
}
