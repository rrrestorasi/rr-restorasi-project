import { requireAuth } from "@/lib/session"
import { UnitForm } from "@/components/admin/unit-form"
import { UnitStepper } from "@/components/admin/unit-stepper"
import Link from "next/link"

export default async function NewUnitPage() {
  const session = await requireAuth()

  return (
    <div className="space-y-6">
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
