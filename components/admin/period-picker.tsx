"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { SlidePill } from "@/components/admin/motion"
import { MonthPicker } from "@/components/admin/month-picker"
import { PERIODS, type Period } from "@/lib/db/dashboard-periods"

/** Period tabs + (for Bulanan) a month grid picker. `month`/`max` are "YYYY-MM". */
export function PeriodPicker({ period, month, max }: { period: Period; month: string; max: string }) {
  const router = useRouter()
  return (
    <div className="flex flex-wrap items-center gap-2">
      {period === "month" && (
        <MonthPicker value={month} max={max} onPick={(v) => v && router.push(`?period=month&m=${v}`, { scroll: false })} />
      )}
      <nav className="glass relative inline-flex h-10 items-center rounded-full border border-white/70 p-1" aria-label="Periode">
        <SlidePill />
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
