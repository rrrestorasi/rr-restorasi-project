import { requireAuth } from "@/lib/session"
import { ReceiptForm } from "@/components/admin/receipt-form"
import { BackButton } from "@/components/admin/back-button"

export default async function NewReceiptPage() {
  const session = await requireAuth()

  return (
    <div className="space-y-6">
      <BackButton href="/admin/receipts" />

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
