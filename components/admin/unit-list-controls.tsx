"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowDownUp, CalendarArrowDown, CalendarArrowUp, CalendarCheck, CalendarPlus, Check, ChevronDown, CircleAlert, CircleCheck, CircleDashed, CircleX, ClockArrowDown, ClockArrowUp, History, Layers, LogIn, Wallet, type LucideIcon } from "lucide-react"
import { MonthPicker, useKeepOnScreen } from "@/components/admin/month-picker"
import { UNIT_SORTS, MONTH_FIELDS, PAY_FILTERS, type MonthField, type PayFilter, type UnitSort } from "@/lib/db/unit-sort"

/** Updates URL params (null = remove) and resets pagination. */
export function useSetParam() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  return (key: string | Record<string, string | null>, value?: string | null) => {
    const next = new URLSearchParams(params.toString())
    const changes = typeof key === "string" ? { [key]: value ?? null } : key
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    next.delete("page")
    const qs = next.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
}

const MONTH_ICON: Record<MonthField, LucideIcon> = { entry: LogIn, exit: CalendarCheck, created: CalendarPlus }
const PAY_ICON: Record<PayFilter, LucideIcon> = { "": Layers, unsettled: CircleAlert, unpaid: CircleX, partial: CircleDashed, paid: CircleCheck }
const SORT_ICON: Record<UnitSort, LucideIcon> = { recent: History, entry_desc: CalendarArrowDown, entry_asc: CalendarArrowUp, exit_asc: ClockArrowUp, exit_desc: ClockArrowDown }

/** Month filter, payment filter and sort dropdown for the units list. */
export function UnitListControls({ month, monthBy, pay, sort, max }: { month: string; monthBy: MonthField; pay: PayFilter; sort: UnitSort; max: string }) {
  const setParam = useSetParam()
  const [by, setBy] = useState<MonthField>(monthBy)
  useEffect(() => setBy(monthBy), [monthBy])
  const field = MONTH_FIELDS.find((f) => f.value === by)!
  // Est. keluar can be in the coming months; the others can't be in the future.
  const maxFor = by === "exit" ? `${Number(max.slice(0, 4)) + 1}-12` : max
  const byParam = (b: MonthField) => (b === "entry" ? null : b)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <MonthPicker
        value={month}
        max={maxFor}
        emptyLabel="Semua bulan"
        align="start"
        prefix={`${field.short}: `}
        onPick={(v) => setParam({ month: v, by: v ? byParam(by) : null })}
        header={
          <div className="-mx-3 mb-3 border-b border-[#E9EAEB] px-3 pb-3">
            <div role="group" aria-label="Filter bulan berdasarkan" className="flex gap-1 rounded-xl bg-[#F5F5F7] p-1">
              {MONTH_FIELDS.map((f) => {
                const Icon = MONTH_ICON[f.value]
                return (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={by === f.value}
                  onClick={() => {
                    setBy(f.value)
                    if (month) setParam("by", byParam(f.value))
                  }}
                  className={`flex flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1.5 min-[360px]:gap-1.5 min-[360px]:px-2 py-2 text-xs font-semibold ${by === f.value ? "bg-white text-[#181D27] shadow-sm ring-1 ring-black/5" : "text-[#717680] hover:text-[#181D27]"}`}
                >
                  <Icon size={14} className={`max-[359px]:hidden ${by === f.value ? "text-[var(--series-1)]" : ""}`} />
                  {f.short}
                </button>
                )
              })}
            </div>
          </div>
        }
      />
      <PillSelect
        icon={Wallet}
        label="Pembayaran"
        options={PAY_FILTERS}
        icons={PAY_ICON}
        groups={[1]}
        value={pay}
        active={!!pay}
        onPick={(v) => setParam("bayar", v || null)}
      />
      <PillSelect
        icon={ArrowDownUp}
        label="Urutkan"
        options={UNIT_SORTS}
        icons={SORT_ICON}
        groups={[1, 3]}
        value={sort}
        onPick={(v) => setParam("sort", v === "recent" ? null : v)}
      />
    </div>
  )
}

/** Pill button + option list (single choice). `active` darkens the pill when a filter is set; `groups` = indexes that start a new group. */
function PillSelect<T extends string>({ icon: Icon, label, options, icons, groups, value, active, onPick }: {
  icon: LucideIcon
  label: string
  options: readonly { value: T; label: string }[]
  icons: Record<T, LucideIcon>
  groups: number[]
  value: T
  active?: boolean
  onPick: (v: T) => void
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const menu = useKeepOnScreen<HTMLUListElement>(open)
  const current = options.find((o) => o.value === value) ?? options[0]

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
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.label}`}
        className={`glass inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold text-[#181D27] hover:bg-white/70 ${active ? "border-[#181D27]/30" : "border-white/70"}`}
      >
        <Icon size={15} className="text-[#717680]" />
        {current.label}
        <ChevronDown size={15} className={`text-[#717680] transition duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
        <ul ref={menu} role="listbox" aria-label={label} data-open={open} className="dropdown scroll-m-4 menu-card absolute left-0 top-full z-30 mt-2 w-64 p-1.5">
          {options.map((o, i) => {
            const OptIcon: LucideIcon = icons[o.value]
            const on = o.value === value
            return (
            <li key={o.value} className={groups.includes(i) ? "-mx-1.5 mt-1.5 border-t border-[#E9EAEB] px-1.5 pt-1.5" : ""}>
              <button
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => { setOpen(false); onPick(o.value) }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${on ? "bg-[#F5F5F7] text-[#181D27]" : "text-[#414651] hover:bg-[#F5F5F7]"}`}
              >
                <OptIcon size={18} strokeWidth={1.75} className={on ? "text-[#181D27]" : "text-[#717680]"} />
                <span className="flex-1">{o.label}</span>
                {on && <Check size={16} className="text-[#181D27]" />}
              </button>
            </li>
            )
          })}
        </ul>
    </div>
  )
}
