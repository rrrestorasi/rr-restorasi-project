import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { getUnitById } from "@/lib/db/units"
import { getTasksByUnit } from "@/lib/db/tasks"
import { UnitEditTabs } from "@/components/admin/unit-edit-tabs"
import { CopyPortalLink } from "@/components/admin/copy-portal-link"
import { notFound, redirect } from "next/navigation"
import { BackButton } from "@/components/admin/back-button"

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
          <BackButton href="/admin/units" />

          {/* Page header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-[#181D27]">Tambah Unit</h1>
              <p className="mt-1 text-base text-[#535862]">Manage keseluruhan unit kendaraan</p>
            </div>
            <CopyPortalLink unitId={id} regional={unit.regional} />
          </div>

        </>
      ) : (
        <>
          <BackButton href="/admin/units" />

          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
