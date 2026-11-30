import type { Metadata } from "next"
import { requireAuth } from "@/lib/session"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export const metadata: Metadata = { title: "Dashboard Admin" }

const REGIONAL_LABEL: Record<string, string> = { JKT: "Jakarta", SBY: "Surabaya", BALI: "Bali" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()
  const isSuperAdmin = session.user.role === "SUPER_ADMIN"
  const roleLabel = isSuperAdmin
    ? "Super Admin"
    : `Admin ${REGIONAL_LABEL[session.user.regional ?? ""] ?? ""}`.trim()

  return (
    <div className="min-h-screen bg-[#FAFAFA] lg:flex">
      <AdminSidebar userName={session.user.name} roleLabel={roleLabel} isSuperAdmin={isSuperAdmin} />
      <main className="mx-auto w-full min-w-0 max-w-[1400px] flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10 print:p-0">
        {children}
      </main>
    </div>
  )
}
