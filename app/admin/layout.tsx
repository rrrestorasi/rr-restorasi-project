import type { Metadata } from "next"
import { cookies } from "next/headers"
import { requireAuth } from "@/lib/session"
import { Suspense } from "react"
import { MotionRoot } from "@/components/admin/motion"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export const metadata: Metadata = { title: "Dashboard Admin" }

const REGIONAL_LABEL: Record<string, string> = { JKT: "Jakarta", SBY: "Surabaya", BALI: "Bali" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()
  const isSuperAdmin = session.user.role === "SUPER_ADMIN"
  const roleLabel = isSuperAdmin
    ? "Super Admin"
    : `Admin ${REGIONAL_LABEL[session.user.regional ?? ""] ?? ""}`.trim()

  const sidebarCollapsed = (await cookies()).get("sidebar")?.value === "collapsed"

  return (
    <div className="admin-shell app-bg min-h-screen lg:flex">
      <Suspense><MotionRoot /></Suspense>
      <AdminSidebar userName={session.user.name} roleLabel={roleLabel} isSuperAdmin={isSuperAdmin} defaultCollapsed={sidebarCollapsed} />
      <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
        {children}
      </main>
    </div>
  )
}
