import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { getUnitById } from "@/lib/db/units"
import { getTasksByUnit } from "@/lib/db/tasks"
import { UnitEditTabs } from "@/components/admin/unit-edit-tabs"
import { CopyPortalLink } from "@/components/admin/copy-portal-link"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

export default async function EditUnitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; new?: string }>
}) {
  const session = await requireAuth()
  const { id } = await params
  const { tab, new: isNew } = await searchParams

  const unit = await getUnitById(id)
  if (!unit) notFound()
  if (!canAccessUnit(session, unit.regional)) redirect("/admin/units")

  const tasks = await getTasksByUnit(id)

  return (
    <div className="space-y-6">
      {isNew ? (
        <>
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/admin/units" className="rounded-md px-2 py-1 font-semibold text-[#717680] hover:text-[#414651]">
              Unit Kendaraan
            </Link>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-[#A4A7AE]">
              <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rounded-md bg-[#FAFAFA] px-2 py-1 font-semibold text-[#414651]">
              Tambah Unit
            </span>
          </nav>

          {/* Page header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-[#181D27]">Tambah Unit</h1>
              <p className="mt-1 text-base text-[#535862]">Manage keseluruhan unit kendaraan</p>
            </div>
            <CopyPortalLink unitId={id} regional={unit.regional} />
          </div>

        </>
      ) : (
        <>
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/admin/units" className="rounded-md px-2 py-1 font-semibold text-[#717680] hover:text-[#414651]">
              Unit Kendaraan
            </Link>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-[#A4A7AE]">
              <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="rounded-md bg-[#FAFAFA] px-2 py-1 font-semibold text-[#414651]">
              {unit.unitBrand} {unit.unitModel}
            </span>
          </nav>

          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-[#181D27]">
                {unit.unitBrand} {unit.unitModel}
              </h1>
              <p className="mt-1 text-base text-[#535862]">
                {REGIONAL_LABEL[unit.regional]} · {unit.plateNumber}
              </p>
            </div>
            <CopyPortalLink unitId={id} regional={unit.regional} />
          </div>
        </>
      )}

      <UnitEditTabs
        unit={unit}
        tasks={tasks}
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
        defaultTab={tab === "pengerjaan" ? "pengerjaan" : tab === "pembayaran" ? "pembayaran" : "info"}
        stepperMode
      />
    </div>
  )
}
