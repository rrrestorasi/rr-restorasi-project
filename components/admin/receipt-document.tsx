import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import type { Receipt } from "@prisma/client"
import { receiptNumber } from "@/lib/validators/receipt"
import { InvoicePrintButton } from "@/components/admin/invoice-print-button"
import { DocWatermark } from "@/components/admin/doc-watermark"
import { InvoiceCloseButton } from "@/components/admin/invoice-close-button"
import { FitToWidth } from "@/components/admin/fit-to-width"

const REGIONAL_LABEL: Record<string, string> = { JKT: "Jakarta", SBY: "Surabaya", BALI: "Bali" }

export function ReceiptDocument({ r }: { r: Receipt }) {
  const no = receiptNumber(r)
  const isUnit = r.type === "UNIT"
  const items = isUnit
    ? [`Unit ${r.vehicleType}${r.plateNumber ? ` — ${r.plateNumber}` : ""}`]
    : (r.itemDesc ?? "").split("\n").map((s) => s.trim()).filter(Boolean)

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          * { visibility: hidden; }
          #tt-root, #tt-root * { visibility: visible; }
          #tt-root { position: absolute; left: 0; top: 0; width: 100%; padding: 0; max-width: none; /* margin cukup dari p-10 kertas, sama seperti preview */ box-sizing: border-box; }
          .print-hide { display: none !important; }
          .avoid-break { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>

      <div className="print-hide mb-3 flex items-center justify-between">
        <InvoiceCloseButton fallbackHref="/admin/receipts" />
        <InvoicePrintButton />
      </div>

      <div className="print-hide mb-4 flex items-start gap-2 rounded-lg bg-[#F6F6F6] px-4 py-3 text-xs text-[#717680] sm:hidden">
        <span>
          Tampilan di layar kecil mungkin terlihat berbeda — ini hanya preview.
          File PDF yang dicetak atau diunduh akan tampil sempurna dalam format A4.
        </span>
      </div>

      <FitToWidth>
        <div id="tt-root" className="relative mx-auto max-w-3xl">
          <DocWatermark src={r.regional === "BALI" ? "/logo-bali.png" : undefined} print />
          <div className="paper relative rounded-lg border border-[#E9EAEB] bg-white p-10 print:rounded-none print:border-0 ">
            <DocWatermark src={r.regional === "BALI" ? "/logo-bali.png" : undefined} />
            {/* Header — logo left, title right */}
            <div className="flex items-start justify-between gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.regional === "BALI" ? "/logo-bali.png" : "/logo.png"}
                alt="RR Restorasi"
                className="h-12 object-contain"
                style={{ filter: "brightness(0)" }}
              />
              <div className="text-right">
                <h1 className="text-3xl font-bold tracking-tight text-[#181D27]">TANDA TERIMA</h1>
                <p className="mt-0.5 text-sm font-semibold text-[#535862]">#{no}</p>
                <p className="mt-0.5 text-xs text-[#A4A7AE]">
                  Diterbitkan: {format(r.createdAt, "d MMMM yyyy", { locale: idLocale })}
                </p>
              </div>
            </div>

            <hr className="my-5 border-[#E9EAEB]" />

            {/* Customer + receipt detail */}
            <div className="grid grid-cols-2 gap-10">
              <div>
                <SectionLabel>Diterima Dari</SectionLabel>
                <div className="mt-3 space-y-2.5">
                  <InfoRow label="Nama" value={r.customerName} />
                  <InfoRow label="Telepon" value={r.phone} />
                  <InfoRow label="Kendaraan" value={r.vehicleType} />
                  {r.plateNumber && <InfoRow label="Nomor Polisi" value={r.plateNumber} mono />}
                  <InfoRow label="Cabang" value={REGIONAL_LABEL[r.regional] ?? r.regional} />
                </div>
              </div>
              <div>
                <SectionLabel>Detail Penerimaan</SectionLabel>
                <div className="mt-3 space-y-2.5">
                  <InfoRow label="Tgl. Terima" value={format(r.receivedDate, "d MMMM yyyy", { locale: idLocale })} />
                  <InfoRow label="Jenis" value={isUnit ? "Unit Mobil" : "Barang"} />
                  <InfoRow label="Total Item" value={`${items.length} item`} />
                </div>
              </div>
            </div>

            {/* Item table */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <SectionLabel>{isUnit ? "Rincian Unit" : "Rincian Barang"}</SectionLabel>
                <p className="text-[10px] text-[#A4A7AE]">#{no}</p>
              </div>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#181D27]">
                    <th className="pb-2.5 pr-4 text-left text-xs font-semibold text-[#414651]" style={{ width: 32 }}>No</th>
                    <th className="pb-2.5 text-left text-xs font-semibold text-[#414651]">{isUnit ? "Unit" : "Barang"}</th>
                    <th className="pb-2.5 text-right text-xs font-semibold text-[#414651]" style={{ width: 90 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-b border-[#F0F0F0] align-middle">
                      <td className="py-2.5 pr-4 text-[#A4A7AE]">{i + 1}</td>
                      <td className="py-2.5 font-medium text-[#181D27]">{item}</td>
                      <td className="py-2.5 text-right text-xs font-semibold text-[#067647]">Diterima</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Notes bar */}
            <div className="avoid-break mt-6 flex items-start justify-between gap-6 rounded-lg bg-[#F6F6F6] px-5 py-4">
              <div className="min-w-0">
                <p className="text-xs text-[#A4A7AE]">Catatan</p>
                <p className="mt-0.5 whitespace-pre-line text-sm font-semibold text-[#181D27]">{r.notes || "—"}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-[#A4A7AE]">Jenis Penerimaan</p>
                <p className="mt-0.5 text-sm font-semibold text-[#067647]">{isUnit ? "Unit Mobil" : "Barang"}</p>
              </div>
            </div>

            {/* Photos */}
            {r.photoUrls.length > 0 && (
              <div className="mt-6">
                <SectionLabel>Dokumentasi Foto</SectionLabel>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {r.photoUrls.map((url) => (
                    <div key={url} className="avoid-break overflow-hidden rounded-lg border border-[#E9EAEB]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Foto" className="aspect-[4/3] w-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Signatures */}
            <div className="avoid-break mt-10 grid grid-cols-2 gap-16">
              <div>
                <SectionLabel>Diserahkan oleh</SectionLabel>
                <div className="mt-14 border-t border-[#414651] pt-2">
                  <p className="text-xs text-[#717680]">{r.customerName}</p>
                </div>
              </div>
              <div>
                <SectionLabel>Diterima oleh</SectionLabel>
                <div className="mt-14 border-t border-[#414651] pt-2">
                  <p className="text-xs text-[#717680]">RR Restorasi</p>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#E9EAEB] pt-5 text-center">
              <p className="text-xs text-[#A4A7AE]">Simpan tanda terima ini sebagai bukti pengambilan.</p>
            </div>
          </div>
        </div>
      </FitToWidth>
    </>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">{children}</p>
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-28 shrink-0 text-xs text-[#A4A7AE]">{label}</span>
      <span className={`whitespace-pre-line text-sm font-medium text-[#414651] ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  )
}
