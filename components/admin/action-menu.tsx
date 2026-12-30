"use client"

import { useId, useRef } from "react"
import { EllipsisVertical } from "lucide-react"

const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium"
export const menuItem = `${item} text-[#414651] hover:bg-zinc-100`
export const menuItemDanger = `${item} text-[#F04438] hover:bg-red-50`

/** Tombol titik tiga. Popover bawaan browser: tampil di atas tabel (tidak terpotong overflow), tutup lewat klik luar / Esc. */
export function ActionMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const menuId = useId()
  const menu = useRef<HTMLDivElement>(null)
  const close = () => menu.current?.hidePopover()

  // Dipasang sebelum popover terbuka; dibuka ke atas kalau ruang di bawah tidak cukup.
  function place(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const up = r.bottom + 200 > innerHeight
    Object.assign(menu.current!.style, {
      inset: "auto",
      right: `${document.documentElement.clientWidth - r.right}px`,
      ...(up ? { bottom: `${innerHeight - r.top + 4}px` } : { top: `${r.bottom + 4}px` }),
    })
    addEventListener("scroll", close, { capture: true, once: true })
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        onClick={place}
        aria-label={`Aksi untuk ${label}`}
        title="Aksi"
        className="act rounded-full p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
      >
        <EllipsisVertical size={18} />
      </button>
      <div ref={menu} id={menuId} popover="auto" onClick={close} className="w-48 rounded-xl border border-[#E9EAEB] bg-white p-1 shadow-lg">
        {children}
      </div>
    </>
  )
}
