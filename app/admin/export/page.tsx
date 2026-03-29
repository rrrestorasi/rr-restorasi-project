import { requireAuth } from "@/lib/session"
import { redirect } from "next/navigation"
import { ExportForm } from "@/components/admin/export-form"

export default async function ExportPage() {
  const session = await requireAuth()
  if (session.user.role !== "SUPER_ADMIN") redirect("/admin/dashboard")

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#181D27]">Export CSV</h1>
        <p className="mt-1 text-base text-[#535862]">
          Download rekap bulanan dalam format CSV (Excel-compatible)
        </p>
      </div>
      <ExportForm />
    </div>
  )
}
