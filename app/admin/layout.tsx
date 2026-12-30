import type { Metadata } from "next"
import { cookies } from "next/headers"
import { requireAuth } from "@/lib/session"
import { Suspense } from "react"
import { MotionRoot } from "@/components/admin/motion"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export const metadata: Metadata = { title: "Dashboard Admin" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()
  const isSuperAdmin = session.user.role === "SUPER_ADMIN"

  const sidebarCollapsed = (await cookies()).get("sidebar")?.value === "collapsed"

  return (
    <div className="admin-shell app-bg min-h-screen lg:flex">
      <Suspense><MotionRoot /></Suspense>
      <AdminSidebar userName={session.user.name} isSuperAdmin={isSuperAdmin} defaultCollapsed={sidebarCollapsed} />
      <main className="w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
        {children}
      </main>
    </div>
  )
}
