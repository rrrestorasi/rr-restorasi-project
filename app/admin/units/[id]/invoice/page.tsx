import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"
import { getUnitById } from "@/lib/db/units"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import { InvoicePrintButton } from "@/components/admin/invoice-print-button"
import { InvoiceCloseButton } from "@/components/admin/invoice-close-button"

async function buildDocNumber(unitId: string, prefix: string): Promise<string> {
  const unit = await getUnitById(unitId)
  if (!unit) return `${prefix}/???/001`
  const seq = await prisma.workshopUnit.count({
    where: { regional: unit.regional, createdAt: { lte: unit.createdAt } },
  })
  const isBali = unit.regional === "BALI"
  const num = isBali ? seq : seq + 100
  const pad = isBali ? 3 : 5
  return `${prefix}/${unit.regional}/${String(num).padStart(pad, "0")}`
}

async function getInvoiceNumber(unitId: string): Promise<string> {
  return buildDocNumber(unitId, "INV")
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const invoiceNumber = await getInvoiceNumber(id)
  return { title: `Invoice #${invoiceNumber}` }
}

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  CASH: "Tunai",
  BANK_TRANSFER: "Transfer Bank",
}

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  UNPAID: "Belum Bayar",
  PARTIAL: "Bayar Sebagian",
  PAID: "Lunas",
}

const PAYMENT_STATUS_COLOR: Record<string, string> = {
  UNPAID: "#B54708",
  PARTIAL: "#F79009",
  PAID: "#067647",
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount)
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await requireAuth()
  const { id } = await params

  const unit = await getUnitById(id)
  if (!unit) notFound()
  if (!canAccessUnit(session, unit.regional)) redirect("/admin/units")

  const invoiceNumber = await getInvoiceNumber(id)

  const subtotal = unit.tasks.reduce((sum, t) => sum + (t.price ?? 0), 0)
  const adjustmentsNet = unit.adjustments.reduce(
    (sum, a) => (a.type === "ADD" ? sum + a.value : sum - a.value),
    0
  )
  const totalPrice = Math.max(0, subtotal + adjustmentsNet)
  const paidAmount = unit.paidAmount
  const remaining = Math.max(0, totalPrice - paidAmount)

  const paymentStatusLabel = PAYMENT_STATUS_LABEL[unit.paymentStatus] ?? unit.paymentStatus
  const paymentStatusColor = PAYMENT_STATUS_COLOR[unit.paymentStatus] ?? "#414651"

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          * { visibility: hidden; }
          #invoice-root, #invoice-root * { visibility: visible; }
          #invoice-root {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 12mm 15mm;
            box-sizing: border-box;
          }
          .print-hide { display: none !important; }
          .page-break { break-after: page; page-break-after: always; }
          .task-card { break-inside: avoid; page-break-inside: avoid; }
          .doc-thead td { padding-top: 12mm; }
          .inv-hr { margin-top: 8px !important; margin-bottom: 8px !important; }
          .inv-info-grid { margin-top: 6px !important; }
          .inv-info-grid .space-y-2\\.5 > * + * { margin-top: 3px !important; }
          .cost-section { margin-top: 8px !important; }
          .compact-row td { padding-top: 3px !important; padding-bottom: 3px !important; }
          .payment-block { margin-top: 8px !important; }
          .payment-summary-rows > * + * { margin-top: 3px !important; }
          /* Info bar + footer kept together — small block, won't cause big gap */
          .payment-closing { break-inside: avoid; page-break-inside: avoid; }
          .payment-info { margin-top: 6px !important; padding: 8px 14px !important; }
          .invoice-footer { margin-top: 6px !important; padding-top: 6px !important; }
          .task-card { padding: 10px !important; border-radius: 8px !important; }
          .task-card .task-label { font-size: 8px !important; }
          .task-card .task-name { font-size: 12px !important; margin-top: 2px !important; }
          .task-card .task-badge { font-size: 9px !important; padding: 1px 6px !important; }
          .task-card .task-price { font-size: 11px !important; margin-top: 4px !important; }
          .task-card .photo-label { font-size: 8px !important; margin-bottom: 4px !important; }
          .task-card img { max-height: 110px !important; }
          .task-card .photo-grid { gap: 8px !important; margin-top: 8px !important; }
          .task-list > * + * { margin-top: 12px !important; }
        }
      `}</style>

      {/* Toolbar — hidden when printing */}
      <div className="print-hide mb-3 flex items-center justify-between">
        <InvoiceCloseButton fallbackHref={`/admin/units/${id}`} />
        <InvoicePrintButton />
      </div>

      {/* Mobile preview notice */}
      <div className="print-hide mb-4 flex items-start gap-2 rounded-xl bg-[#F6F6F6] px-4 py-3 text-xs text-[#717680] sm:hidden">
        <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="#A4A7AE" strokeWidth="1.3" />
          <path d="M8 7v4M8 5.5v.5" stroke="#A4A7AE" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <span>
          Tampilan di layar kecil mungkin terlihat berbeda — ini hanya preview.
          File PDF yang dicetak atau diunduh akan tampil sempurna dalam format A4.
        </span>
      </div>

      {/* Invoice root — scrollable on mobile so layout tetap utuh */}
      <div className="print:contents overflow-x-auto print:overflow-visible">
      <div id="invoice-root" className="relative mx-auto max-w-3xl min-w-[600px] print:min-w-0">
        {/* Watermark */}
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden print:fixed">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            aria-hidden="true"
            className="w-[480px] rotate-[-20deg] opacity-[0.025]"
          />
        </div>

        {/* ===== PAGE 1: Detail & Payment ===== */}
        <div className="page-break relative rounded-2xl border border-[#E9EAEB] bg-white p-10 shadow-sm print:rounded-none print:border-0 print:shadow-none">
          {/* Header — logo left, invoice copy right */}
          <div className="flex items-start justify-between gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={unit.regional === "BALI" ? "/logo-bali.png" : "/logo.png"}
              alt="RR Restorasi"
              className="h-12 object-contain"
              style={{ filter: "brightness(0)" }}
            />
            <div className="text-right">
              <h1 className="text-3xl font-bold tracking-tight text-[#181D27]">INVOICE</h1>
              <p className="mt-0.5 text-sm font-semibold text-[#535862]">#{invoiceNumber}</p>
              <p className="mt-0.5 text-xs text-[#A4A7AE]">
                Diterbitkan: {format(new Date(), "d MMMM yyyy", { locale: idLocale })}
              </p>
            </div>
          </div>

          <hr className="inv-hr my-5 border-[#E9EAEB]" />

          {/* Bill To + Service Detail */}
          <div className="inv-info-grid grid grid-cols-2 gap-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Tagihan Kepada</p>
              <div className="mt-3 space-y-2.5">
                <InfoRow label="Nama" value={unit.ownerName} />
                <InfoRow label="Telepon" value={unit.phone} />
                <InfoRow label="Kendaraan" value={`${unit.unitBrand} ${unit.unitModel}`} />
                <InfoRow label="Nomor Polisi" value={unit.plateNumber} mono />
                <InfoRow label="Cabang" value={REGIONAL_LABEL[unit.regional] ?? unit.regional} />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Detail Servis</p>
              <div className="mt-3 space-y-2.5">
                <InfoRow
                  label="Tgl. Masuk"
                  value={format(new Date(unit.entryDate), "d MMMM yyyy", { locale: idLocale })}
                />
                <InfoRow
                  label="Est. Keluar"
                  value={format(new Date(unit.estimatedExit), "d MMMM yyyy", { locale: idLocale })}
                />
                <InfoRow label="Total Item" value={`${unit.tasks.length} pengerjaan`} />
              </div>
            </div>
          </div>

          {/* Cost Breakdown Table — thead repeats on overflow pages */}
          <div className="cost-section mt-5">
            <table className="w-full border-collapse text-sm">
              <thead className="doc-thead">
                <tr>
                  <td colSpan={4} style={{ paddingBottom: 0 }}>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Rincian Biaya</p>
                      <p className="text-[10px] text-[#A4A7AE]">#{invoiceNumber}</p>
                    </div>
                  </td>
                </tr>
                <tr className="border-b-2 border-[#181D27]">
                  <th className="pb-2.5 pr-4 text-left text-xs font-semibold text-[#414651]" style={{ width: 32 }}>No</th>
                  <th className="pb-2.5 text-left text-xs font-semibold text-[#414651]">Pengerjaan</th>
                  <th className="pb-2.5 px-4 text-left text-xs font-semibold text-[#414651]" style={{ width: 80 }}>Status</th>
                  <th className="pb-2.5 text-right text-xs font-semibold text-[#414651]" style={{ width: 110 }}>Harga</th>
                </tr>
              </thead>
              <tbody>
                {unit.tasks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-sm text-[#A4A7AE]">
                      Belum ada pengerjaan
                    </td>
                  </tr>
                ) : (
                  unit.tasks.map((task, i) => (
                    <tr key={task.id} className={`border-b border-[#F0F0F0] align-middle ${unit.tasks.length <= 10 ? "compact-row" : ""}`}>
                      <td className="py-2.5 pr-4 text-[#A4A7AE]">{i + 1}</td>
                      <td className="py-2.5">
                        <p className="font-medium text-[#181D27]">{task.taskName}</p>
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={`text-xs font-semibold ${task.taskStatus === "COMPLETED" ? "text-[#067647]" : "text-[#B54708]"}`}>
                          {task.taskStatus === "COMPLETED" ? "Selesai" : "Proses"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-[#414651]">
                        {task.price != null ? formatRupiah(task.price) : <span className="text-[#D5D7DA]">—</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Payment summary — flows naturally, no forced break */}
          <div className="payment-block mt-6">
            <div className="border-t border-[#E9EAEB] pt-4">
              <div className="payment-summary-rows space-y-2.5">
                <SummaryRow label="Subtotal" value={formatRupiah(subtotal)} />
                {unit.adjustments.map((adj) => (
                  <SummaryRow
                    key={adj.id}
                    label={adj.label}
                    value={`${adj.type === "ADD" ? "+" : "−"} ${formatRupiah(adj.value)}`}
                    add={adj.type === "ADD"}
                    deduct={adj.type === "DEDUCT"}
                  />
                ))}
                {unit.adjustments.length > 0 && <div className="border-t border-[#E9EAEB]" />}
                <SummaryRow label="Total" value={formatRupiah(totalPrice)} bold />
                <SummaryRow label="Sudah Dibayar" value={formatRupiah(paidAmount)} />
                <div className="border-t border-[#E9EAEB]" />
                <SummaryRow label="Sisa Tagihan" value={formatRupiah(remaining)} bold />
              </div>
            </div>
          </div>

          {/* Info bar + footer — kept together (~30mm), won't cause big gap */}
          <div className="payment-closing" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
            <div className="payment-info mt-6 flex items-center justify-between rounded-xl bg-[#F6F6F6] px-5 py-4">
              <div>
                <p className="text-xs text-[#A4A7AE]">Metode Pembayaran</p>
                <p className="mt-0.5 text-sm font-semibold text-[#181D27]">
                  {unit.paymentMethod
                    ? PAYMENT_METHOD_LABEL[unit.paymentMethod] ?? unit.paymentMethod
                    : "—"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#A4A7AE]">Status Pembayaran</p>
                <p className="mt-0.5 text-sm font-bold" style={{ color: paymentStatusColor }}>
                  {paymentStatusLabel}
                </p>
              </div>
            </div>

            <div className="invoice-footer mt-10 border-t border-[#E9EAEB] pt-6 text-center">
              <p className="text-xs text-[#A4A7AE]">
                Terima kasih atas kepercayaan Anda menggunakan layanan RR Restorasi.
              </p>
            </div>
          </div>
        </div>

        {/* ===== PAGE 2+: Task Details + Photos ===== */}
        {unit.tasks.length > 0 && (
          <div className="relative mt-6 rounded-2xl border border-[#E9EAEB] bg-white p-10 shadow-sm print:mt-0 print:rounded-none print:border-0 print:shadow-none">
            {/* table so thead repeats on every printed page */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead className="doc-thead">
                <tr>
                  <td>
                    <div className="mb-5 flex items-end justify-between border-b border-[#E9EAEB] pb-4">
                      <div>
                        <h2 className="text-lg font-bold text-[#181D27]">Detail Pengerjaan</h2>
                        <p className="mt-0.5 text-sm text-[#717680]">
                          {unit.unitBrand} {unit.unitModel} — {unit.plateNumber}
                        </p>
                      </div>
                      <p className="text-xs text-[#A4A7AE]">#{invoiceNumber}</p>
                    </div>
                  </td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className="task-list space-y-6">
                      {unit.tasks.map((task, i) => (
                        <div key={task.id} className="task-card rounded-xl border border-[#E9EAEB] p-5" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <p className="task-label text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">
                                Pengerjaan {i + 1}
                              </p>
                              <p className="task-name mt-1 text-base font-semibold text-[#181D27]">{task.taskName}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <span className={`task-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                task.taskStatus === "COMPLETED" ? "bg-[#ECFDF3] text-[#067647]" : "bg-[#FFFAEB] text-[#B54708]"
                              }`}>
                                {task.taskStatus === "COMPLETED" ? "Selesai" : "Dalam Proses"}
                              </span>
                              {task.price != null && (
                                <p className="task-price mt-2 font-mono text-sm font-semibold text-[#181D27]">
                                  {formatRupiah(task.price)}
                                </p>
                              )}
                            </div>
                          </div>
                          {(task.photoUrl || task.photoAfterUrl) && (
                            <div className="photo-grid mt-4 grid grid-cols-2 gap-4">
                              {task.photoUrl && (
                                <div>
                                  <p className="photo-label mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">
                                    Foto Before
                                  </p>
                                  <div className="overflow-hidden rounded-lg border border-[#E9EAEB]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={task.photoUrl} alt="Foto before" className="w-full object-cover" style={{ maxHeight: 200 }} />
                                  </div>
                                </div>
                              )}
                              {task.photoAfterUrl && (
                                <div>
                                  <p className="photo-label mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#17B26A]">
                                    Foto After
                                  </p>
                                  <div className="overflow-hidden rounded-lg border border-[#ABEFC6]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={task.photoAfterUrl} alt="Foto after" className="w-full object-cover" style={{ maxHeight: 200 }} />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>
    </>
  )
}

function InfoRow({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-28 shrink-0 text-xs text-[#A4A7AE]">{label}</span>
      <span className={`text-sm font-medium text-[#414651] ${mono ? "font-mono" : ""}`}>
        {value}
      </span>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  bold,
  add,
  deduct,
}: {
  label: string
  value: string
  bold?: boolean
  add?: boolean
  deduct?: boolean
}) {
  const valueColor = add ? "text-[#067647]" : deduct ? "text-red-500" : bold ? "text-[#181D27]" : "text-[#414651]"
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={`text-sm ${bold ? "font-semibold text-[#181D27]" : "text-[#717680]"}`}>
        {label}
      </span>
      <span className={`text-sm ${bold ? "font-bold" : ""} ${valueColor}`}>
        {value}
      </span>
    </div>
  )
}
