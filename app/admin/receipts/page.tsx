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
  searchParams: Promise<{ page?: string; q?: string }>
}) {
  const session = await requireAuth()
  const params = await searchParams
  const page = Math.max(1, Number(params.page ?? 1) || 1)
  const q = params.q?.trim() || undefined
  const regional = scopedRegional(session)

  const where = {
    AND: [
      regional ? { regional } : {},
      tokenWhere(q, ["customerName", "plateNumber", "vehicleType", "phone", "itemDesc"], "plateNumber"),
    ],
  }

  const [total, receipts] = await Promise.all([
    prisma.receipt.count({ where }),
    prisma.receipt.findMany({
      where,
      orderBy: { createdAt: "desc" },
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

      <div className="glass flex justify-end rounded-lg border border-white/70 p-1.5">
        <SearchInput placeholder="Cari nama, nopol, atau mobil" />
      </div>

      <div className="glass overflow-x-auto rounded-lg border border-white/70">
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
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#717680]">
                  {q ? "Tidak ada tanda terima yang cocok dengan pencarian" : "Belum ada tanda terima"}
                </td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr key={r.id} className="border-b border-black/5 transition duration-200 last:border-0 hover:bg-white/60">
                  <td className={`${td} font-medium text-[#181D27]`}>{receiptNumber(r)}</td>
                  <td className={td}>{format(r.receivedDate, "d MMM yyyy", { locale: idLocale })}</td>
                  <td className={td}>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${r.type === "UNIT" ? "text-[#4b3bb5]" : "text-[#b54708]"}`}>
                      <span className={`h-2 w-2 rounded-full ${r.type === "UNIT" ? "bg-[#6250d6]" : "bg-[#eb6834]"}`} />
                      {r.type === "UNIT" ? "Unit Mobil" : "Barang"}
                    </span>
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
                      <ReceiptDeleteButton id={r.id} />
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
