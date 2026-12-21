import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { getUnits } from "@/lib/db/units"
import { SlidePill, SwipeNav } from "@/components/admin/motion"
import { UnitTable } from "@/components/admin/unit-table"
import Link from "next/link"
import { SearchInput } from "@/components/admin/search-input"
import { UnitListControls } from "@/components/admin/unit-list-controls"
import { monthRange, parseUnitSort, parseMonthField, parsePayFilter } from "@/lib/db/unit-sort"
import type { Regional } from "@prisma/client"

const REGIONAL_FILTERS = [
  { label: "Semua", value: "" },
  { label: "Jakarta", value: "JKT" },
  { label: "Surabaya", value: "SBY" },
  { label: "Bali", value: "BALI" },
]

const STATUS_FILTERS = [
  { label: "Semua", value: "" },
  { label: "Dalam Proses", value: "pending" },
  { label: "Selesai", value: "completed" },
]

function buildUnitsHref(params: { regional?: string; status?: string; q?: string; month?: string; by?: string; bayar?: string; sort?: string; page?: number }) {
  const qs = new URLSearchParams()
  if (params.regional) qs.set("regional", params.regional)
  if (params.status) qs.set("status", params.status)
  if (params.q) qs.set("q", params.q)
  if (params.month) qs.set("month", params.month)
  if (params.month && params.by && params.by !== "entry") qs.set("by", params.by)
  if (params.bayar) qs.set("bayar", params.bayar)
  if (params.sort && params.sort !== "recent") qs.set("sort", params.sort)
  if (params.page && params.page > 1) qs.set("page", String(params.page))
  const str = qs.toString()
  return str ? `/admin/units?${str}` : "/admin/units"
}

export default async function UnitsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; regional?: string; status?: string; q?: string; month?: string; by?: string; bayar?: string; sort?: string }>
}) {
  const session = await requireAuth()
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const isSuperAdmin = session.user.role === "SUPER_ADMIN"

  const sessionRegional = scopedRegional(session)
  const filterRegional = isSuperAdmin
    ? (params.regional as Regional | undefined) || undefined
    : sessionRegional

  const activeStatus = params.status ?? ""
  const filterStatus =
    activeStatus === "completed" ? "COMPLETED" : activeStatus === "pending" ? "PENDING" : undefined

  const q = params.q?.trim() || undefined
  const month = monthRange(params.month) ? params.month! : ""
  const monthBy = parseMonthField(params.by)
  const sort = parseUnitSort(params.sort)
  const pay = parsePayFilter(params.bayar)
  const result = await getUnits({ regional: filterRegional, status: filterStatus, q, month, monthBy, pay, sort, page })
  const keep = { q, month: month || undefined, by: monthBy, bayar: pay || undefined, sort }
  const thisMonth = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7)
  const activeRegional = params.regional ?? ""

  return (
    <div className="space-y-4 pb-20 lg:pb-0">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#181D27]">Unit Kendaraan</h1>
          <p className="mt-0.5 text-sm text-[#717680]">{result.total} unit terdaftar</p>
        </div>
        <Link
          href="/admin/units/new"
          aria-label="Tambah Unit"
          className="fab fixed bottom-[calc(20px+env(safe-area-inset-bottom))] right-5 z-30 flex h-14 w-14 shrink-0 items-center justify-center gap-1.5 rounded-full btn-gradient text-sm font-semibold text-white shadow-lg lg:static lg:h-auto lg:w-auto lg:px-3.5 lg:py-2 lg:shadow-none"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6 lg:h-4 lg:w-4">
            <path d="M10 4v12M4 10h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="hidden lg:inline">Tambah Unit</span>
        </Link>
      </div>

      {/* Toolbar: filters left, search right */}
      <div className="glass flex flex-col gap-2 rounded-3xl border border-white/70 p-1.5 lg:flex-row lg:rounded-full lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex gap-1">
            <SlidePill />
            {STATUS_FILTERS.map((f) => {
              const isActive = activeStatus === f.value
              return (
                <Link
                  key={f.value}
                  href={buildUnitsHref({ regional: activeRegional || undefined, status: f.value || undefined, ...keep })}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-center text-sm font-semibold transition duration-200 sm:flex-none ${
                    isActive ? "bg-[#181D27] text-white" : "text-[#717680] hover:bg-white/60 hover:text-[#414651]"
                  }`}
                >
                  {f.label}
                </Link>
              )
            })}
          </div>
          {isSuperAdmin && (
            <>
              <span className="hidden h-5 w-px bg-black/10 sm:block" />
              <div className="relative flex gap-1 overflow-x-auto">
                <SlidePill className="bg-white ring-1 ring-black/5" />
                {REGIONAL_FILTERS.map((f) => {
                  const isActive = activeRegional === f.value
                  return (
                    <Link
                      key={f.value}
                      href={buildUnitsHref({ regional: f.value || undefined, status: activeStatus || undefined, ...keep })}
                      aria-current={isActive ? "page" : undefined}
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition duration-200 ${
                        isActive ? "bg-white text-[#181D27] ring-1 ring-black/5" : "text-[#717680] hover:bg-white/60 hover:text-[#414651]"
                      }`}
                    >
                      {f.value ? f.label : "Semua cabang"}
                    </Link>
                  )
                })}
              </div>
            </>
          )}
        </div>
        <SearchInput placeholder="Cari nopol, pemilik, atau merek" />
      </div>

      <UnitListControls month={month} monthBy={monthBy} pay={pay} sort={sort} max={thisMonth} />

      <SwipeNav
        hrefs={STATUS_FILTERS.map((f) => buildUnitsHref({ regional: activeRegional || undefined, status: f.value || undefined, ...keep }))}
        index={Math.max(0, STATUS_FILTERS.findIndex((f) => f.value === activeStatus))}
      >
      <UnitTable
        data={result.data}
        showRegional={isSuperAdmin}
        searching={!!q || !!month || !!pay}
        sort={sort}
        page={result.page}
        totalPages={result.totalPages}
      />
      </SwipeNav>
    </div>
  )
}
