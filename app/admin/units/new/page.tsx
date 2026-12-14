import { redirect } from "next/navigation"
import { format } from "date-fns"
import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { receiptNumber } from "@/lib/validators/receipt"
import { splitVehicle } from "@/lib/utils/car-brand"
import { UnitForm, type UnitFormValues } from "@/components/admin/unit-form"
import { UnitStepper } from "@/components/admin/unit-stepper"
import { BackButton } from "@/components/admin/back-button"

export default async function NewUnitPage({ searchParams }: { searchParams: Promise<{ tt?: string }> }) {
  const session = await requireAuth()
  const { tt } = await searchParams

  // ?tt=<receiptId>: prefill from a Tanda Terima (jenis Unit) and link it on save.
  const receipt = tt
    ? await prisma.receipt.findUnique({ where: { id: tt }, include: { unit: { select: { id: true } } } })
    : null
  if (tt && (!receipt || receipt.type !== "UNIT" || !canAccessUnit(session, receipt.regional))) redirect("/admin/receipts")
  if (receipt?.unit) redirect(`/admin/units/${receipt.unit.id}`)

  let initial: Partial<UnitFormValues> | undefined
  if (receipt) {
    const { brand, model } = splitVehicle(receipt.vehicleType)
    initial = {
      ownerName: receipt.customerName,
      phone: receipt.phone,
      plateNumber: receipt.plateNumber ?? "",
      unitBrand: brand,
      unitModel: model,
      regional: receipt.regional,
      entryDate: format(receipt.receivedDate, "yyyy-MM-dd"),
    }
  }

  return (
    <div className="space-y-6">
      <BackButton href={receipt ? "/admin/receipts" : "/admin/units"} />

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Tambah Unit</h1>
        <p className="mt-1 text-base text-[#535862]">
          {receipt
            ? `Data diisi dari Tanda Terima ${receiptNumber(receipt)} — cek & lengkapi estimasi keluar`
            : "Manage keseluruhan unit kendaraan"}
        </p>
      </div>

      {/* Stepper */}
      <UnitStepper step={1} />

      {/* Form */}
      <UnitForm
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
        defaultRegional={session.user.regional ?? undefined}
        stepperMode
        initial={initial}
        receiptId={receipt?.id}
      />
    </div>
  )
}
