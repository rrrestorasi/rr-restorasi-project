import type { Metadata } from "next"
import { requireAuth } from "@/lib/session"
import { AdminNavbar } from "@/components/admin/admin-navbar"

export const metadata: Metadata = { title: "Dashboard Admin" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA]">
      <AdminNavbar
        userName={session.user.name}
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
      />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 py-12">{children}</main>
    </div>
  )
}
