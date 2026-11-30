"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowDownUp, Check, ChevronDown } from "lucide-react"
import { MonthPicker } from "@/components/admin/month-picker"
import { UNIT_SORTS, type UnitSort } from "@/lib/db/unit-sort"

/** Updates one URL param (null = remove) and resets pagination. */
export function useSetParam() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  return (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete("page")
    const qs = next.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
}

/** Entry-month filter + sort dropdown for the units list. */
export function UnitListControls({ month, sort, max }: { month: string; sort: UnitSort; max: string }) {
  const setParam = useSetParam()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = UNIT_SORTS.find((s) => s.value === sort) ?? UNIT_SORTS[0]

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
      <MonthPicker value={month} max={max} emptyLabel="Semua bulan" onPick={(v) => setParam("month", v)} />
      <div ref={box} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="glass inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/70 px-4 text-sm font-semibold text-[#181D27] hover:bg-white/70"
        >
          <ArrowDownUp size={15} className="text-[#717680]" />
          {current.label}
          <ChevronDown size={15} className={`text-[#717680] transition duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul role="listbox" aria-label="Urutkan" className="glass-strong absolute left-0 top-full z-30 mt-2 w-60 rounded-lg border border-white/80 p-1.5 sm:left-auto sm:right-0">
            {UNIT_SORTS.map((s) => (
              <li key={s.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={s.value === sort}
                  onClick={() => { setOpen(false); setParam("sort", s.value === "recent" ? null : s.value) }}
                  className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-medium text-[#414651] hover:bg-[#F5F5F7]"
                >
                  <span className="flex-1">{s.label}</span>
                  {s.value === sort && <Check size={14} className="text-[#181D27]" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
