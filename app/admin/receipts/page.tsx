import { EmptyState } from "@/components/admin/empty-state"
import { SearchX, ClipboardCheck, Car, CarFront } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { receiptNumber } from "@/lib/validators/receipt"
import { tokenWhere } from "@/lib/utils/search"
import { Pagination } from "@/components/admin/pagination"
import { SearchInput } from "@/components/admin/search-input"
import { ReceiptDeleteButton } from "@/components/admin/receipt-delete-button"
import { IconInvoice } from "@/components/admin/unit-table"

const PAGE_SIZE = 20

export default async function ReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; unit?: string }>
}) {
  const session = await requireAuth()
  const params = await searchParams
  const page = Math.max(1, Number(params.page ?? 1) || 1)
  const q = params.q?.trim() || undefined
  const regional = scopedRegional(session)
  const pendingOnly = params.unit === "belum"

  const where = {
    AND: [
      regional ? { regional } : {},
      pendingOnly ? { type: "UNIT" as const, unit: { is: null } } : {},
      tokenWhere(q, ["customerName", "plateNumber", "vehicleType", "phone", "itemDesc"], "plateNumber"),
    ],
  }

  const [total, receipts] = await Promise.all([
    prisma.receipt.count({ where }),
    prisma.receipt.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { unit: { select: { id: true } } },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ])

  const th = "whitespace-nowrap px-4 py-2.5 text-left text-xs font-medium text-[#717680]"
  const td = "whitespace-nowrap px-4 py-3 text-sm text-[#414651]"

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#181D27]">Tanda Terima</h1>
          <p className="mt-0.5 text-sm text-[#717680]">{total} tanda terima</p>
        </div>
        <Link
          href="/admin/receipts/new"
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-full btn-gradient px-3.5 py-2 text-sm font-semibold"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M10 4v12M4 10h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Buat Tanda Terima
        </Link>
      </div>

      <div className="glass flex flex-col gap-2 rounded-3xl border border-white/70 p-1.5 sm:flex-row sm:items-center sm:justify-between sm:rounded-full">
        <div className="flex gap-1">
          {[
            { label: "Semua", href: q ? `?q=${encodeURIComponent(q)}` : "?", active: !pendingOnly },
            { label: "Belum Diproses", href: `?unit=belum${q ? `&q=${encodeURIComponent(q)}` : ""}`, active: pendingOnly },
          ].map((t) => (
            <Link
              key={t.label}
              href={`/admin/receipts${t.href}`}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${t.active ? "btn-gradient" : "text-[#535862] hover:bg-white/60"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <SearchInput placeholder="Cari nama, nopol, atau mobil" />
      </div>

      {/* Mobile/tablet cards */}
      <div className="space-y-3 md:hidden">
        {receipts.length === 0 && (
          <ReceiptsEmpty searching={!!q} pending={pendingOnly} />
        )}
        {receipts.map((r) => (
          <div key={r.id} className="glass rounded-lg border border-[#E9EAEB] p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#181D27]">{r.customerName}</p>
                <p className="mt-0.5 text-xs text-[#717680]">
                  {receiptNumber(r)} · {format(r.receivedDate, "d MMM yyyy", { locale: idLocale })}
                </p>
              </div>
              <TypeBadge type={r.type} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div className="min-w-0">
                <p className="text-xs text-[#717680]">Kendaraan</p>
                <p className="truncate text-[#414651]">{r.vehicleType}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#717680]">Nomor Polisi</p>
                <p className="truncate text-[#414651]">{r.plateNumber ?? "—"}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#E9EAEB] pt-3">
              <Link
                href={`/admin/receipts/${r.id}`}
                target="_blank"
                className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                Cetak
              </Link>
              <div className="flex items-center gap-2">
                <UnitLink r={r} />
                <ReceiptDeleteButton id={r.id} info={r} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass hidden overflow-x-auto rounded-lg border border-white/70 md:block">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-black/5 bg-white/50">
              <th className={th}>No. Tanda Terima</th>
              <th className={th}>Tanggal</th>
              <th className={th}>Jenis</th>
              <th className={th}>Customer</th>
              <th className={th}>Nomor Polisi</th>
              <th className={th}>Kendaraan</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {receipts.length === 0 ? (
              <tr>
                <td colSpan={7}><ReceiptsEmpty searching={!!q} pending={pendingOnly} /></td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr key={r.id} className="border-b border-black/5 transition duration-200 last:border-0 hover:bg-white/60">
                  <td className={`${td} font-medium text-[#181D27]`}>{receiptNumber(r)}</td>
                  <td className={td}>{format(r.receivedDate, "d MMM yyyy", { locale: idLocale })}</td>
                  <td className={td}>
                    <TypeBadge type={r.type} />
                  </td>
                  <td className={`${td} font-medium text-[#181D27]`}>{r.customerName}</td>
                  <td className={td}>{r.plateNumber ?? "—"}</td>
                  <td className={td}>{r.vehicleType}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/receipts/${r.id}`}
                        target="_blank"
                        title="Cetak tanda terima"
                        className="rounded-full p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                      >
                        <IconInvoice />
                      </Link>
                      <UnitLink r={r} />
                      <ReceiptDeleteButton id={r.id} info={r} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={Math.ceil(total / PAGE_SIZE)} />
    </div>
  )
}

function TypeBadge({ type }: { type: "UNIT" | "BARANG" }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium ${type === "UNIT" ? "text-[#4b3bb5]" : "text-[#b54708]"}`}>
      <span className={`h-2 w-2 rounded-full ${type === "UNIT" ? "bg-[#6250d6]" : "bg-[#eb6834]"}`} />
      {type === "UNIT" ? "Unit Mobil" : "Barang"}
    </span>
  )
}

/** Unit-type receipts: open the linked unit, or start a unit prefilled from this receipt. */
function UnitLink({ r }: { r: { id: string; type: "UNIT" | "BARANG"; unit: { id: string } | null } }) {
  if (r.type !== "UNIT") return null
  return r.unit ? (
    <Link
      href={`/admin/units/${r.unit.id}`}
      title="Lihat unit"
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5D7DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#414651] hover:bg-zinc-50"
    >
      <CarFront size={14} /> Lihat Unit
    </Link>
  ) : (
    <Link
      href={`/admin/units/new?tt=${r.id}`}
      title="Buat unit dari tanda terima ini"
      className="btn-gradient inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold"
    >
      <Car size={14} /> Proses ke Unit
    </Link>
  )
}

function ReceiptsEmpty({ searching, pending }: { searching: boolean; pending: boolean }) {
  if (pending && !searching) return <EmptyState icon={CarFront} title="Semua tanda terima mobil sudah diproses" />
  return searching
    ? <EmptyState icon={SearchX} title="Tidak ditemukan" hint="Coba kata kunci lain: nama, nopol, atau mobil" />
    : <EmptyState icon={ClipboardCheck} title="Belum ada tanda terima" hint="Buat tanda terima saat customer mengantar mobil atau barang" />
}
