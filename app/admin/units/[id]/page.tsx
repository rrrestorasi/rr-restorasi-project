import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { getUnitById } from "@/lib/db/units"
import { getTasksByUnit } from "@/lib/db/tasks"
import { computeOverallStatus } from "@/lib/utils/status"
import { TaskList } from "@/components/admin/task-list"
import { PaymentForm } from "@/components/admin/payment-form"
import { CopyPortalLink } from "@/components/admin/copy-portal-link"
import { notFound, redirect } from "next/navigation"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import Link from "next/link"
import type { PaymentStatus } from "@/types"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Belum Dibayar",
  PARTIAL: "Dibayar Sebagian",
  PAID: "Lunas",
}

const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  UNPAID: "bg-red-100 text-red-700",
  PARTIAL: "bg-yellow-100 text-yellow-700",
  PAID: "bg-green-100 text-green-700",
}

export default async function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await requireAuth()
  const { id: unitId } = await params

  const unit = await getUnitById(unitId)
  if (!unit) notFound()
  if (!canAccessUnit(session, unit.regional)) redirect("/admin/units")

  const tasks = await getTasksByUnit(unitId)
  const overallStatus = computeOverallStatus(tasks)
  const totalPrice = tasks.reduce((sum, t) => sum + (t.price ?? 0), 0)

  function formatRp(amount: number) {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/admin/units"
            className="mb-1 inline-block text-sm text-zinc-400 hover:text-zinc-600"
          >
            ← Kembali
          </Link>
          <h1 className="text-xl font-bold text-zinc-800">
            {unit.unitBrand} {unit.unitModel}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            {REGIONAL_LABEL[unit.regional]} · Est. Keluar:{" "}
            {format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
              overallStatus === "COMPLETED"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {overallStatus === "COMPLETED" ? "Selesai" : "Dalam Proses"}
          </span>
          <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${PAYMENT_STATUS_STYLE[unit.paymentStatus]}`}>
            {PAYMENT_STATUS_LABEL[unit.paymentStatus]}
          </span>
          <CopyPortalLink unitId={unitId} regional={unit.regional} />
          <Link
            href={`/admin/units/${unitId}/edit`}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-50"
          >
            Edit Unit
          </Link>
        </div>
      </div>

      {/* Info card */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm sm:grid-cols-4">
        <InfoItem label="Pemilik" value={unit.ownerName} />
        <InfoItem label="No. HP" value={unit.phone} />
        <InfoItem label="Nopol" value={unit.plateNumber} />
        <InfoItem
          label="Tanggal Masuk"
          value={format(new Date(unit.entryDate), "d MMM yyyy", { locale: id })}
        />
      </div>

      {/* Payment summary card */}
      {totalPrice > 0 && (
        <div className="grid grid-cols-3 gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm">
          <div>
            <p className="text-xs text-zinc-400">Total Tagihan</p>
            <p className="font-semibold text-zinc-800">{formatRp(totalPrice)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Sudah Dibayar</p>
            <p className="font-semibold text-zinc-800">{formatRp(unit.paidAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Sisa</p>
            <p className={`font-semibold ${totalPrice - unit.paidAmount > 0 ? "text-red-600" : "text-green-600"}`}>
              {formatRp(Math.max(0, totalPrice - unit.paidAmount))}
            </p>
          </div>
        </div>
      )}

      {/* Task list */}
      <TaskList
        tasks={tasks}
        unitId={unitId}
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
      />

      {/* Payment form (non-stepper mode) */}
      <PaymentForm unit={{ ...unit, tasks }} onBack={() => {}} />
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="font-medium text-zinc-700">{value}</p>
    </div>
  )
}
