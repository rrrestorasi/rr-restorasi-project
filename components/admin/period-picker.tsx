"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { PERIODS, type Period } from "@/lib/db/dashboard-periods"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]

/** Period tabs + (for Bulanan) a month grid picker. `month`/`max` are "YYYY-MM". */
export function PeriodPicker({ period, month, max }: { period: Period; month: string; max: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [y, m] = month.split("-").map(Number)
  const [maxY, maxM] = max.split("-").map(Number)
  const [year, setYear] = useState(y)
  const box = useRef<HTMLDivElement>(null)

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
    <div className="flex flex-wrap items-center gap-2">
      {period === "month" && (
        <div ref={box} className="relative">
          <button
            type="button"
            onClick={() => { setYear(y); setOpen((o) => !o) }}
            aria-expanded={open}
            className="glass inline-flex h-10 items-center gap-2 rounded-full border border-white/70 px-4 text-sm font-semibold text-[#181D27] hover:bg-white/70"
          >
            <CalendarDays size={15} className="text-[#717680]" />
            {MONTHS_LONG[m - 1]} {y}
            <ChevronDown size={15} className={`text-[#717680] transition duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="glass-strong absolute left-0 top-full z-30 mt-2 w-64 rounded-lg border border-white/80 p-3 sm:left-auto sm:right-0">
              <div className="mb-2 flex items-center justify-between">
                <button type="button" onClick={() => setYear(year - 1)} aria-label="Tahun sebelumnya" className="rounded-full p-1.5 text-[#535862] hover:bg-[#F5F5F7]">
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-semibold text-[#181D27]">{year}</span>
                <button type="button" onClick={() => setYear(year + 1)} disabled={year >= maxY} aria-label="Tahun berikutnya" className="rounded-full p-1.5 text-[#535862] hover:bg-[#F5F5F7] disabled:opacity-30">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {MONTHS.map((label, i) => {
                  const future = year > maxY || (year === maxY && i + 1 > maxM)
                  const active = year === y && i + 1 === m
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={future}
                      onClick={() => {
                        setOpen(false)
                        router.push(`?period=month&m=${year}-${String(i + 1).padStart(2, "0")}`, { scroll: false })
                      }}
                      className={`rounded-full py-1.5 text-sm font-medium disabled:opacity-30 ${
                        active ? "bg-[#181D27] text-white" : "text-[#414651] hover:bg-[#F5F5F7]"
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
      <nav className="glass inline-flex h-10 items-center rounded-full border border-white/70 p-1" aria-label="Periode">
        {PERIODS.map((o) => (
          <Link
            key={o.value}
            href={`?period=${o.value}`}
            scroll={false}
            aria-current={o.value === period ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition duration-200 ${
              o.value === period ? "bg-[#181D27] text-white" : "text-[#535862] hover:bg-white/70 hover:text-[#181D27]"
            }`}
          >
            {o.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
