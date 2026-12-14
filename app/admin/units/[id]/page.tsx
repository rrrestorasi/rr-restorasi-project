import { requireAuth } from "@/lib/session"
import { PAYMENT_LABEL } from "@/lib/utils/payment"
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
import { Pencil, ClipboardCheck } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { receiptNumber } from "@/lib/validators/receipt"
import { BackButton } from "@/components/admin/back-button"
import type { PaymentStatus } from "@/types"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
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

  const [tasks, receipt] = await Promise.all([
    getTasksByUnit(unitId),
    unit.receiptId ? prisma.receipt.findUnique({ where: { id: unit.receiptId } }) : null,
  ])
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
            <Chip tone={PAYMENT_TONE[unit.paymentStatus]}>{PAYMENT_LABEL[unit.paymentStatus]}</Chip>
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
      <div className={`grid grid-cols-1 gap-4 ${totalPrice > 0 ? "sm:grid-cols-2" : ""}`}>
        <div className="glass rounded-lg border border-white/70 p-5">
          <div className="flex items-start justify-between gap-3">
            <InfoItem label="Pemilik" value={unit.ownerName} />
            <span className="shrink-0 whitespace-nowrap rounded border border-[#D5D7DA] px-2 py-0.5 text-xs font-medium text-[#414651]">
              {unit.plateNumber}
            </span>
          </div>
          <div className="mt-4 min-w-0">
            <p className="text-xs text-[#717680]">No. HP</p>
            <a href={`tel:${unit.phone}`} className="mt-0.5 block truncate text-sm font-semibold text-[#1570EF] hover:underline">
              {unit.phone}
            </a>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-6 border-t border-[#E9EAEB] pt-4">
            <InfoItem label="Tanggal Masuk" value={format(new Date(unit.entryDate), "d MMM yyyy", { locale: id })} />
            <InfoItem label="Estimasi Keluar" value={format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })} />
          </div>
        </div>
        {totalPrice > 0 && (
          <div className="glass flex flex-col justify-center rounded-lg border border-white/70 p-5">
            <p className="text-xs text-[#717680]">Sisa Tagihan</p>
            <p className={`mt-1 text-2xl font-bold ${remaining > 0 ? "text-[#B42318]" : "text-[#067647]"}`}>
              {remaining > 0 ? formatRp(remaining) : "Lunas"}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E9EAEB]">
              <div
                className="h-full rounded-full bg-[#17B26A]"
                style={{ width: `${Math.min(100, (unit.paidAmount / totalPrice) * 100)}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between gap-3 text-xs text-[#717680]">
              <span>Dibayar {formatRp(unit.paidAmount)}</span>
              <span>dari {formatRp(totalPrice)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Linked Tanda Terima: condition-on-arrival photos & notes */}
      {receipt && (
        <div className="glass rounded-lg border border-white/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck size={18} className="text-[#717680]" />
              <h2 className="text-sm font-semibold text-[#181D27]">Tanda Terima {receiptNumber(receipt)}</h2>
              <span className="text-xs text-[#717680]">· diterima {format(receipt.receivedDate, "d MMM yyyy", { locale: id })}</span>
            </div>
            <Link
              href={`/admin/receipts/${receipt.id}`}
              target="_blank"
              className="rounded-full border border-[#D5D7DA] px-3 py-1 text-xs font-semibold text-[#414651] hover:bg-zinc-50"
            >
              Lihat / Cetak
            </Link>
          </div>
          {receipt.notes && <p className="mt-3 whitespace-pre-line text-sm text-[#414651]">{receipt.notes}</p>}
          {receipt.photoUrls.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {receipt.photoUrls.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="Foto kondisi awal" className="h-20 w-28 rounded-md border border-[#E9EAEB] object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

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

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[#717680]">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-[#181D27]">{value}</p>
    </div>
  )
}
