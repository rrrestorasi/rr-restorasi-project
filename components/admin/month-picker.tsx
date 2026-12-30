"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]

/** Dropdown yang baru dibuka digeser secukupnya supaya tidak keluar layar (kiri, kanan, maupun bawah). */
export function useKeepOnScreen<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!open || !el) return
    // offset*, bukan getBoundingClientRect: tidak terpengaruh animasi buka
    const left = el.offsetParent!.getBoundingClientRect().left + el.offsetLeft
    const max = document.documentElement.clientWidth - 16 - el.offsetWidth
    el.style.translate = `${Math.max(16, Math.min(left, max)) - left}px 0`
    el.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [open])
  return ref
}

/** Pill button + 12-month grid. `value`/`max` are "YYYY-MM"; value "" = none (needs `emptyLabel`). */
export function MonthPicker({ value, max, onPick, emptyLabel, prefix, header, align = "end" }: {
  value: string
  max: string
  onPick: (v: string | null) => void
  emptyLabel?: string
  /** Shown before the month in the button, e.g. "Keluar:". */
  prefix?: string
  /** Extra controls at the top of the popover. */
  header?: React.ReactNode
  /** Popover edge on wide screens: "end" for pickers on the right of a row. */
  align?: "start" | "end"
}) {
  const [open, setOpen] = useState(false)
  const [maxY, maxM] = max.split("-").map(Number)
  const [y, m] = value ? value.split("-").map(Number) : [maxY, 0]
  const [year, setYear] = useState(y)
  const box = useRef<HTMLDivElement>(null)
  const menu = useKeepOnScreen<HTMLDivElement>(open)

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

  function pick(v: string | null) {
    setOpen(false)
    onPick(v)
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => { setYear(y); setOpen((o) => !o) }}
        aria-expanded={open}
        className="glass inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/70 px-4 text-sm font-semibold text-[#181D27] hover:bg-white/70"
      >
        <CalendarDays size={15} className="text-[#717680]" />
        {value ? <>{prefix && <span className="font-medium text-[#717680]">{prefix}</span>}{MONTHS_LONG[m - 1]} {y}</> : emptyLabel}
        <ChevronDown size={15} className={`text-[#717680] transition duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
        <div ref={menu} data-open={open} className={`dropdown scroll-m-4 menu-card absolute left-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] p-3 ${align === "end" ? "sm:left-auto sm:right-0" : ""}`}>
          {header}
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => setYear(year - 1)} aria-label="Tahun sebelumnya" className="rounded-xl p-2 text-[#535862] hover:bg-[#F5F5F7]">
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-[#181D27]">{year}</span>
            <button type="button" onClick={() => setYear(year + 1)} disabled={year >= maxY} aria-label="Tahun berikutnya" className="rounded-xl p-2 text-[#535862] hover:bg-[#F5F5F7] disabled:opacity-30">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {MONTHS.map((label, i) => {
              const future = year > maxY || (year === maxY && i + 1 > maxM)
              const active = !!value && year === y && i + 1 === m
              return (
                <button
                  key={label}
                  type="button"
                  disabled={future}
                  onClick={() => pick(`${year}-${String(i + 1).padStart(2, "0")}`)}
                  className={`rounded-xl py-2 text-sm font-medium disabled:opacity-30 ${
                    active ? "bg-[#181D27] text-white" : "text-[#414651] hover:bg-[#F5F5F7]"
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
          {emptyLabel && value && (
            <button
              type="button"
              onClick={() => pick(null)}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium text-[#535862] hover:bg-[#F5F5F7]"
            >
              <X size={14} /> {emptyLabel}
            </button>
          )}
        </div>
    </div>
  )
}
