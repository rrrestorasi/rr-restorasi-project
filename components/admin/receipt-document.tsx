import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import type { Receipt } from "@prisma/client"
import { receiptNumber } from "@/lib/validators/receipt"
import { InvoicePrintButton } from "@/components/admin/invoice-print-button"
import { InvoiceCloseButton } from "@/components/admin/invoice-close-button"

const REGIONAL_LABEL: Record<string, string> = { JKT: "Jakarta", SBY: "Surabaya", BALI: "Bali" }

export function ReceiptDocument({ r }: { r: Receipt }) {
  const no = receiptNumber(r)
  const isUnit = r.type === "UNIT"

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }
        @media print {
          * { visibility: hidden; }
          #tt-root, #tt-root * { visibility: visible; }
          #tt-root { position: absolute; left: 0; top: 0; width: 100%; padding: 12mm 15mm; box-sizing: border-box; }
          .print-hide { display: none !important; }
          .tt-photo { break-inside: avoid; page-break-inside: avoid; }
          .signature-block { break-inside: avoid; page-break-inside: avoid; }
        }
      `}</style>

      <div className="print-hide mb-3 flex items-center justify-between">
        <InvoiceCloseButton fallbackHref="/admin/receipts" />
        <InvoicePrintButton />
      </div>

      <div className="overflow-x-auto print:overflow-visible">
        <div id="tt-root" className="relative mx-auto max-w-3xl min-w-[600px] rounded-2xl border border-[#E9EAEB] bg-white p-10 shadow-sm print:min-w-0 print:rounded-none print:border-0 print:shadow-none">
          {/* Header */}
          <div className="flex items-end justify-between gap-6">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.regional === "BALI" ? "/logo-bali.png" : "/logo.png"}
                alt="RR Restorasi"
                className="h-12 object-contain"
                style={{ filter: "brightness(0)" }}
              />
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#181D27]">TANDA TERIMA</h1>
              <p className="mt-0.5 text-sm font-semibold text-[#535862]">#{no}</p>
            </div>
            <span className="rounded-full border border-[#181D27] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#181D27]">
              {isUnit ? "Unit Mobil" : "Barang"}
            </span>
          </div>

          <hr className="my-7 border-[#E9EAEB]" />

          <div className="grid grid-cols-2 gap-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Customer</p>
              <div className="mt-3 space-y-2.5">
                <InfoRow label="Nama" value={r.customerName} />
                <InfoRow label="Telepon" value={r.phone} />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Penerimaan</p>
              <div className="mt-3 space-y-2.5">
                <InfoRow label="Tgl. Terima" value={format(r.receivedDate, "d MMMM yyyy", { locale: idLocale })} />
                <InfoRow label="Cabang" value={REGIONAL_LABEL[r.regional] ?? r.regional} />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">
              {isUnit ? "Data Kendaraan" : "Data Barang"}
            </p>
            <div className="mt-3 space-y-2.5">
              <InfoRow label="Jenis Mobil" value={r.vehicleType} />
              {r.plateNumber && <InfoRow label="Nomor Polisi" value={r.plateNumber} mono />}
              {r.itemDesc && <InfoRow label="Barang" value={r.itemDesc} />}
              {r.notes && <InfoRow label="Catatan" value={r.notes} />}
            </div>
          </div>

          {r.photoUrls.length > 0 && (
            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A4A7AE]">Foto</p>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {r.photoUrls.map((url) => (
                  <div key={url} className="tt-photo overflow-hidden rounded-lg border border-[#E9EAEB]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="Foto" className="aspect-[4/3] w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="signature-block mt-12 grid grid-cols-2 gap-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A4A7AE]">Diserahkan oleh</p>
              <div className="mt-14 border-t border-[#414651] pt-2">
                <p className="text-xs text-[#717680]">{r.customerName}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A4A7AE]">Diterima oleh</p>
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
    </>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-28 shrink-0 text-xs text-[#A4A7AE]">{label}</span>
      <span className={`whitespace-pre-line text-sm font-medium text-[#414651] ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  )
}
