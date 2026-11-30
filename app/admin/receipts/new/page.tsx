import { requireAuth } from "@/lib/session"
import { ReceiptForm } from "@/components/admin/receipt-form"
import Link from "next/link"

export default async function NewReceiptPage() {
  const session = await requireAuth()

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1 text-sm">
        <Link href="/admin/receipts" className="rounded-md px-2 py-1 font-semibold text-[#717680] hover:text-[#414651]">
          Tanda Terima
        </Link>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-[#A4A7AE]">
          <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="rounded-md bg-[#FAFAFA] px-2 py-1 font-semibold text-[#414651]">Buat Tanda Terima</span>
      </nav>

      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Buat Tanda Terima</h1>
        <p className="mt-1 text-base text-[#535862]">Catat unit mobil atau barang yang diantar customer</p>
      </div>

      <ReceiptForm
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
        defaultRegional={session.user.regional ?? undefined}
      />
    </div>
  )
}
