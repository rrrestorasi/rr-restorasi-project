import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { getUnits } from "@/lib/db/units"
import { UnitTable } from "@/components/admin/unit-table"
import Link from "next/link"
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

function buildUnitsHref(params: { regional?: string; status?: string; page?: number }) {
  const qs = new URLSearchParams()
  if (params.regional) qs.set("regional", params.regional)
  if (params.status) qs.set("status", params.status)
  if (params.page && params.page > 1) qs.set("page", String(params.page))
  const str = qs.toString()
  return str ? `/admin/units?${str}` : "/admin/units"
}

export default async function UnitsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; regional?: string; status?: string }>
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

  const result = await getUnits({ regional: filterRegional, status: filterStatus, page })
  const activeRegional = params.regional ?? ""

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#181D27]">Unit Kendaraan</h1>
          <p className="mt-1 text-base text-[#535862]">{result.total} unit terdaftar</p>
        </div>
        <Link
          href="/admin/units/new"
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#171717] px-3.5 py-2 text-sm font-semibold text-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-[#2a2a2a] sm:inline-flex"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M10 4v12M4 10h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Tambah Unit
        </Link>
      </div>

      {/* Regional filter tabs — Super Admin only */}
      {isSuperAdmin && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#A4A7AE]">Cabang</p>
          <div className="flex items-center gap-1 rounded-[10px] border border-[#E9EAEB] bg-white p-1">
            {REGIONAL_FILTERS.map((f) => {
              const isActive = activeRegional === f.value
              return (
                <Link
                  key={f.value}
                  href={buildUnitsHref({ regional: f.value || undefined, status: activeStatus || undefined })}
                  className={`flex-1 rounded-md px-3 py-2 text-center text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#171717] text-white shadow-[0px_1px_3px_rgba(10,13,18,0.1),0px_1px_2px_-1px_rgba(10,13,18,0.1)]"
                      : "text-[#717680] hover:text-[#414651]"
                  }`}
                >
                  {f.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Status filter tabs */}
      <div className="space-y-1.5">
        {isSuperAdmin && <p className="text-xs font-medium text-[#A4A7AE]">Status</p>}
        <div className="flex items-center gap-1 rounded-[10px] border border-[#E9EAEB] bg-white p-1">
          {STATUS_FILTERS.map((f) => {
            const isActive = activeStatus === f.value
            return (
              <Link
                key={f.value}
                href={buildUnitsHref({ regional: activeRegional || undefined, status: f.value || undefined })}
                className={`flex-1 rounded-md px-3 py-2 text-center text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#171717] text-white shadow-[0px_1px_3px_rgba(10,13,18,0.1),0px_1px_2px_-1px_rgba(10,13,18,0.1)]"
                    : "text-[#717680] hover:text-[#414651]"
                }`}
              >
                {f.label}
              </Link>
            )
          })}
        </div>
      </div>

      <UnitTable
        data={result.data}
        page={result.page}
        totalPages={result.totalPages}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  )
}
