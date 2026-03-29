import { requireAuth } from "@/lib/session"
import { redirect } from "next/navigation"
import { getAllUsers } from "@/app/actions/users"
import { UserList } from "@/components/admin/user-list"

export default async function UsersPage() {
  const session = await requireAuth()
  if (session.user.role !== "SUPER_ADMIN") redirect("/admin/dashboard")

  const users = await getAllUsers()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#181D27]">Kelola Admin</h1>
        <p className="mt-1 text-base text-[#535862]">{users.length} user terdaftar</p>
      </div>
      <UserList users={users} currentUserId={session.user.id} />
    </div>
  )
}
