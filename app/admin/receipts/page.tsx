import Link from "next/link"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { receiptNumber } from "@/lib/validators/receipt"
import { Pagination } from "@/components/admin/pagination"
import { ReceiptDeleteButton } from "@/components/admin/receipt-delete-button"

const PAGE_SIZE = 20

export default async function ReceiptsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>
}) {
  const session = await requireAuth()
  const params = await searchParams
  const page = Math.max(1, Number(params.page ?? 1) || 1)
  const q = params.q?.trim() ?? ""

  const where = {
    regional: scopedRegional(session),
    ...(q && {
      OR: [
        { customerName: { contains: q, mode: "insensitive" as const } },
        { plateNumber: { contains: q, mode: "insensitive" as const } },
        { phone: { contains: q } },
      ],
    }),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#181D27]">Tanda Terima</h1>
          <p className="mt-1 text-base text-[#535862]">{total} tanda terima</p>
        </div>
        <Link
          href="/admin/receipts/new"
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#171717] px-3.5 py-2 text-sm font-semibold text-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-[#2a2a2a]"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M10 4v12M4 10h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Buat Tanda Terima
        </Link>
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari nama, nopol, atau nomor HP"
          className="w-full max-w-sm rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#414651]"
        />
        <button className="rounded-lg border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50">
          Cari
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-[#E9EAEB] bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-[#E9EAEB] bg-[#FAFAFA] text-left text-xs font-medium text-[#535862]">
            <tr>
              <th className="px-6 py-3">No. Tanda Terima</th>
              <th className="px-6 py-3">Tanggal</th>
              <th className="px-6 py-3">Jenis</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Nopol / Mobil</th>
              <th className="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9EAEB]">
            {receipts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-[#A4A7AE]">Belum ada tanda terima</td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr key={r.id} className="text-[#535862]">
                  <td className="px-6 py-4 font-mono font-medium text-[#181D27]">{receiptNumber(r)}</td>
                  <td className="px-6 py-4">{format(r.receivedDate, "d MMM yyyy", { locale: idLocale })}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.type === "UNIT" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
                      {r.type === "UNIT" ? "Unit Mobil" : "Barang"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-[#181D27]">{r.customerName}</p>
                    <p className="text-xs">{r.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-mono">{r.plateNumber ?? "—"}</p>
                    <p className="text-xs">{r.vehicleType}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-4">
                      <Link href={`/admin/receipts/${r.id}`} className="text-sm font-semibold text-[#414651] hover:text-[#181D27]">
                        Cetak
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
