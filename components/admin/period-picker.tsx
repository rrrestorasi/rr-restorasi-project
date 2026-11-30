"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PERIODS, type Period } from "@/lib/db/dashboard-periods"

const field =
  "rounded-full border border-[#E9EAEB] bg-white/80 px-3 py-1.5 text-sm text-[#181D27] focus:border-[#D0D5DD] focus:outline-none focus:ring-2 focus:ring-[#181D27]/10"

/** Period tabs + native month / date-range inputs, all URL-driven. */
export function PeriodPicker({ period, month, from, to, max }: { period: Period; month: string; from: string; to: string; max: string }) {
  const router = useRouter()
  const [tab, setTab] = useState<Period>(period)
  const [f, setF] = useState(from)
  const [t, setT] = useState(to)

  function pick(p: Period) {
    setTab(p)
    if (p !== "range") router.push(`?period=${p}`, { scroll: false })
  }

  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {tab === "month" && (
        <input
          type="month"
          aria-label="Pilih bulan"
          value={month}
          max={max.slice(0, 7)}
          onChange={(e) => e.target.value && router.push(`?period=month&m=${e.target.value}`, { scroll: false })}
          className={field}
        />
      )}
      {tab === "range" && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (f && t) router.push(`?period=range&from=${f <= t ? f : t}&to=${f <= t ? t : f}`, { scroll: false })
          }}
        >
          <input type="date" aria-label="Dari tanggal" value={f} max={max} onChange={(e) => setF(e.target.value)} className={field} required />
          <span className="text-sm text-[#717680]">–</span>
          <input type="date" aria-label="Sampai tanggal" value={t} max={max} onChange={(e) => setT(e.target.value)} className={field} required />
          <button type="submit" className="btn-gradient rounded-full px-4 py-1.5 text-sm font-semibold">Terapkan</button>
        </form>
      )}
      <nav className="glass inline-flex rounded-full border border-white/70 p-1" aria-label="Periode">
        {PERIODS.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => pick(o.value)}
            aria-pressed={o.value === tab}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition duration-200 ${
              o.value === tab ? "bg-[#181D27] text-white" : "text-[#535862] hover:bg-white/70 hover:text-[#181D27]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
