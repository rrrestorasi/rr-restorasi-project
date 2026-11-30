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
import { Pencil } from "lucide-react"
import { BackButton } from "@/components/admin/back-button"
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

  const remaining = Math.max(0, totalPrice - unit.paidAmount)

  return (
    <div className="space-y-6">
      <BackButton href="/admin/units" />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-[#181D27]">
            {unit.unitBrand} {unit.unitModel}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#535862]">
            <span>{REGIONAL_LABEL[unit.regional]}</span>
            <span className="text-[#D5D7DA]">·</span>
            <Chip tone={overallStatus === "COMPLETED" ? "good" : "warning"}>
              {overallStatus === "COMPLETED" ? "Selesai" : "Dalam Proses"}
            </Chip>
            <Chip tone={PAYMENT_TONE[unit.paymentStatus]}>{PAYMENT_STATUS_LABEL[unit.paymentStatus]}</Chip>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CopyPortalLink unitId={unitId} regional={unit.regional} />
          <Link
            href={`/admin/units/${unitId}/edit`}
            className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"
          >
            <Pencil size={14} />
            Edit Unit
          </Link>
        </div>
      </div>

      {/* Info */}
      <div className="glass grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg border border-white/70 p-5 sm:grid-cols-4">
        <InfoItem label="Pemilik" value={unit.ownerName} />
        <InfoItem label="No. HP" value={unit.phone} />
        <InfoItem label="Nomor Polisi" value={unit.plateNumber} mono />
        <InfoItem label="Tanggal Masuk" value={format(new Date(unit.entryDate), "d MMM yyyy", { locale: id })} />
        <InfoItem label="Estimasi Keluar" value={format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })} />
        {totalPrice > 0 && (
          <>
            <InfoItem label="Total Tagihan" value={formatRp(totalPrice)} />
            <InfoItem label="Sudah Dibayar" value={formatRp(unit.paidAmount)} />
            <InfoItem label="Sisa" value={formatRp(remaining)} tone={remaining > 0 ? "text-[#B42318]" : "text-[#067647]"} />
          </>
        )}
      </div>

      {/* Task list */}
      <TaskList tasks={tasks} unitId={unitId} />

      {/* Payment form (non-stepper mode) */}
      <PaymentForm unit={{ ...unit, tasks }} />
    </div>
  )
}

const PAYMENT_TONE: Record<PaymentStatus, "good" | "warning" | "critical"> = {
  UNPAID: "critical",
  PARTIAL: "warning",
  PAID: "good",
}

const CHIP = {
  good: "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]",
  warning: "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]",
  critical: "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]",
}

function Chip({ tone, children }: { tone: keyof typeof CHIP; children: React.ReactNode }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CHIP[tone]}`}>{children}</span>
}

function InfoItem({ label, value, mono, tone }: { label: string; value: string; mono?: boolean; tone?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[#717680]">{label}</p>
      <p className={`mt-0.5 truncate text-sm font-semibold ${tone ?? "text-[#181D27]"} ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  )
}
