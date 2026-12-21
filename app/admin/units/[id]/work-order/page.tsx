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
import { FitToWidth } from "@/components/admin/fit-to-width"
import { DocPages } from "@/components/admin/doc-pages"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

async function getWorkOrderNumber(unitId: string): Promise<string> {
  const unit = await getUnitById(unitId)
  if (!unit) return "WO/???/001"
  const seq = await prisma.workshopUnit.count({
    where: { regional: unit.regional, createdAt: { lte: unit.createdAt } },
  })
  const isBali = unit.regional === "BALI"
  const num = isBali ? seq : seq + 100
  const pad = isBali ? 3 : 5
  return `WO/${unit.regional}/${String(num).padStart(pad, "0")}`
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const woNumber = await getWorkOrderNumber(id)
  return { title: `Work Order #${woNumber}` }
}

export default async function WorkOrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await requireAuth()
  const { id } = await params

  const unit = await getUnitById(id)
  if (!unit) notFound()
  if (!canAccessUnit(session, unit.regional)) redirect("/admin/units")

  const woNumber = await getWorkOrderNumber(id)

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          #wo-root { width: auto; max-width: none; padding: 0; }
          .print-hide { display: none !important; }
          .page-break { break-after: page; page-break-after: always; }
          .task-card { break-inside: avoid; page-break-inside: avoid; }
          .doc-thead td { padding-top: 4mm; }
          .wo-hr { margin-top: 10px !important; margin-bottom: 10px !important; }
          .wo-info-grid { margin-top: 10px !important; }
          .wo-info-grid .space-y-2\\.5 > * + * { margin-top: 3px !important; }
          .wo-task-section { margin-top: 10px !important; }
          .compact-row td { padding-top: 3px !important; padding-bottom: 3px !important; }
          .signature-block { break-inside: avoid; page-break-inside: avoid; margin-top: 16px !important; }
          .wo-footer { margin-top: 8px !important; padding-top: 8px !important; }
          .task-list > * + * { margin-top: 12px !important; }
          .task-card { padding: 10px !important; border-radius: 8px !important; }
          .task-card .task-label { font-size: 8px !important; }
          .task-card .task-name { font-size: 12px !important; margin-top: 2px !important; }
          .task-card .photo-label { font-size: 8px !important; margin-bottom: 4px !important; }
          .task-card img { max-height: none !important; }
          .task-card .photo-grid { grid-template-columns: repeat(2, 46mm) !important; }
          .task-card .photo-grid { gap: 8px !important; margin-top: 8px !important; }
        }
      `}</style>

      {/* Toolbar */}
      <div className="print-hide mb-3 flex items-center justify-between">
        <InvoiceCloseButton fallbackHref={`/admin/units/${id}`} />
        <InvoicePrintButton />
      </div>

      {/* Mobile preview notice */}
      <div className="print-hide mb-4 flex items-start gap-2 rounded-lg bg-[#F6F6F6] px-4 py-3 text-xs text-[#717680] sm:hidden">
        <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="#A4A7AE" strokeWidth="1.3" />
          <path d="M8 7v4M8 5.5v.5" stroke="#A4A7AE" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <span>
          Tampilan di layar kecil mungkin terlihat berbeda — ini hanya preview.
          File PDF yang dicetak atau diunduh akan tampil sempurna dalam format A4.
        </span>
      </div>

      {/* Scrollable wrapper on mobile — layout dokumen tetap utuh */}
      <FitToWidth>
      <div id="wo-root" className="relative mx-auto max-w-3xl">
        {/* Watermark */}
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden print:fixed">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" aria-hidden="true"
            className="w-[480px] rotate-[-20deg] opacity-[0.025]" />
        </div>

        {/* ===== PAGE 1: Work Order Detail ===== */}
        <div className="paper doc-page1 relative rounded-lg border border-[#E9EAEB] bg-white p-10 print:rounded-none print:border-0 ">
          {/* Header */}
          <div className="flex items-end justify-between gap-6">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={unit.regional === "BALI" ? "/logo-bali.png" : "/logo.png"}
                alt="RR Restorasi"
                className="h-12 object-contain"
                style={{ filter: "brightness(0)" }}
              />
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#181D27]">WORK ORDER</h1>
              <p className="mt-0.5 text-sm font-semibold text-[#535862]">#{woNumber}</p>
              <p className="mt-0.5 text-xs text-[#A4A7AE]">
                Diterbitkan: {format(new Date(), "d MMMM yyyy", { locale: idLocale })}
              </p>
            </div>
          </div>

          <hr className="wo-hr my-7 border-[#E9EAEB]" />

          {/* Unit & Service Info */}
          <div className="wo-info-grid grid grid-cols-2 gap-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Informasi Kendaraan</p>
              <div className="mt-3 space-y-2.5">
                <InfoRow label="Pemilik" value={unit.ownerName} />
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

          {/* Task Table for Technician — thead repeats on overflow pages */}
          <div className="wo-task-section mt-9">
            <table className="w-full border-collapse text-sm">
              <thead className="doc-thead">
                <tr>
                  <td colSpan={4} style={{ paddingBottom: 0 }}>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Daftar Pengerjaan</p>
                      <p className="text-[10px] text-[#A4A7AE]">#{woNumber}</p>
                    </div>
                  </td>
                </tr>
                <tr className="border-b-2 border-[#181D27]">
                  <th className="pb-2.5 pr-4 text-left text-xs font-semibold text-[#414651]" style={{ width: 32 }}>No</th>
                  <th className="pb-2.5 text-left text-xs font-semibold text-[#414651]">Pengerjaan</th>
                  <th className="pb-2.5 px-4 text-left text-xs font-semibold text-[#414651]" style={{ width: 160 }}>Teknisi</th>
                  <th className="pb-2.5 text-center text-xs font-semibold text-[#414651]" style={{ width: 48 }}>✓</th>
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
                      <td className="py-3 pr-4 text-[#A4A7AE]">{i + 1}</td>
                      <td className="py-3 font-medium text-[#181D27]">{task.taskName}</td>
                      <td className="py-3 px-4">
                        <div className="border-b border-dashed border-[#D5D7DA]" style={{ minHeight: 20 }} />
                      </td>
                      <td className="py-3 text-center">
                        <div className="mx-auto h-5 w-5 rounded-md border-2 border-[#414651]" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Signature section */}
          <div className="doc-push" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
          <DocPages />
          <div className="signature-block mt-10 grid grid-cols-2 gap-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A4A7AE]">Diketahui oleh</p>
              <div className="mt-10 border-t border-[#414651] pt-2">
                <p className="text-xs text-[#717680]">Kepala Mekanik</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A4A7AE]">Tanggal selesai</p>
              <div className="mt-10 border-t border-[#414651] pt-2">
                <p className="text-xs text-[#717680]">Tanda Tangan & Tanggal</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="wo-footer mt-8 border-t border-[#E9EAEB] pt-5 text-center" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
            <p className="text-xs text-[#A4A7AE]">
              Dokumen internal — diperuntukkan untuk teknisi pelaksana.
            </p>
          </div>
          </div>
        </div>

        {/* ===== PAGE 2+: Task Photos ===== */}
        {unit.tasks.some((t) => t.photoUrl || t.photoAfterUrl) && (
          <div className="relative mt-6 rounded-lg border border-[#E9EAEB] bg-white p-10 print:mt-0 print:rounded-none print:border-0 ">
            {/* table so thead repeats on every printed page */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead className="doc-thead">
                <tr>
                  <td>
                    <div className="mb-5 flex items-end justify-between border-b border-[#E9EAEB] pb-4">
                      <div>
                        <h2 className="text-lg font-bold text-[#181D27]">Dokumentasi Foto</h2>
                        <p className="mt-0.5 text-sm text-[#717680]">
                          {unit.unitBrand} {unit.unitModel} — {unit.plateNumber}
                        </p>
                      </div>
                      <p className="text-xs text-[#A4A7AE]">#{woNumber}</p>
                    </div>
                  </td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className="task-list space-y-6">
                      {unit.tasks
                        .filter((t) => t.photoUrl || t.photoAfterUrl)
                        .map((task, i) => (
                          <div key={task.id} className="task-card rounded-lg border border-[#E9EAEB] p-5" style={{ breakInside: "avoid", pageBreakInside: "avoid" }}>
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="task-label text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">
                                  Pengerjaan {i + 1}
                                </p>
                                <p className="task-name mt-1 text-base font-semibold text-[#181D27]">{task.taskName}</p>
                              </div>
                            </div>
                            {task.description && (
                              <p className="mt-2 text-sm text-[#535862]">{task.description}</p>
                            )}
                            <div className="photo-grid mt-4 grid grid-cols-2 gap-4">
                              {task.photoUrl && (
                                <div>
                                  <p className="photo-label mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">
                                    Foto Before
                                  </p>
                                  <div className="overflow-hidden rounded-lg border border-[#E9EAEB]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={task.photoUrl} alt="Foto before" className="aspect-square w-full object-cover" />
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
                                    <img src={task.photoAfterUrl} alt="Foto after" className="aspect-square w-full object-cover" />
                                  </div>
                                </div>
                              )}
                            </div>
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
      </FitToWidth>
    </>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-28 shrink-0 text-xs text-[#A4A7AE]">{label}</span>
      <span className={`text-sm font-medium text-[#414651] ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  )
}
