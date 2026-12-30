"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

/** Render di luar kartu .glass (backdrop-filter mengurung elemen fixed), tapi tetap di dalam .admin-shell supaya tema berlaku. */
export function inShell(node: React.ReactNode) {
  return createPortal(node, document.querySelector(".admin-shell") ?? document.body)
}

/** Popup: panel dari kanan di tablet/desktop, bottom sheet di HP (lihat .pop-overlay di globals.css).
 *  Render secara kondisional: `{open && <Sheet …/>}`. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const overlay = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !(e.target as Element).closest("select") && !document.querySelector("[data-lightbox]")) onClose()
    }
    document.addEventListener("keydown", key)
    return () => document.removeEventListener("keydown", key)
  }, [onClose])

  useLayoutEffect(() => {
    const el = overlay.current!
    const panel = el.firstElementChild as HTMLElement
    const host = el.parentElement!
    const before = document.activeElement as HTMLElement | null
    panel.focus({ preventScroll: true })
    return () => {
      const from = getComputedStyle(panel).transform
      const scroll = panel.scrollTop
      // Setelah React melepas popup, pasang lagi sebentar untuk animasi keluar (berlaku untuk semua cara menutup).
      queueMicrotask(() => {
        if (el.isConnected) return // StrictMode: efek diulang, popup belum benar-benar ditutup
        before?.focus({ preventScroll: true })
        if (!host.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return
        el.inert = true
        el.style.transition = panel.style.transition = "none"
        el.style.pointerEvents = "none"
        host.append(el)
        panel.scrollTop = scroll
        const to = innerWidth < 640 ? "translateY(100%)" : "translateX(calc(100% + 12px))"
        const opts = { duration: 220, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" } as const
        panel.animate([{ transform: from }, { transform: to }], opts)
        el.animate([{ opacity: 1 }, { opacity: 0 }], opts).onfinish = () => el.remove()
      })
    }
  }, [])

  return inShell(
    <div
      ref={overlay}
      className="pop-overlay fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm print:hidden"
      onClick={(e) => { e.stopPropagation(); onClose() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="border border-[#E9EAEB] bg-white shadow-xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#E9EAEB] px-4 py-3">
          <button type="button" onClick={onClose} aria-label="Tutup" className="act block rounded-full p-2 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-[#181D27]">{title}</h2>
          {children}
        </div>
      </div>
    </div>,
  )
}
