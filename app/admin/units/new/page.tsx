import { requireAuth } from "@/lib/session"
import { UnitForm } from "@/components/admin/unit-form"
import { UnitStepper } from "@/components/admin/unit-stepper"
import { BackButton } from "@/components/admin/back-button"

export default async function NewUnitPage() {
  const session = await requireAuth()

  return (
    <div className="space-y-6">
      <BackButton href="/admin/units" />

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Tambah Unit</h1>
        <p className="mt-1 text-base text-[#535862]">Manage keseluruhan unit kendaraan</p>
      </div>

      {/* Stepper */}
      <UnitStepper step={1} />

      {/* Form */}
      <UnitForm
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
        defaultRegional={session.user.regional ?? undefined}
        stepperMode
      />
    </div>
  )
}
