import { auth } from "@/auth"
import { redirect } from "next/navigation"
import type { UserRole } from "@prisma/client"

export async function requireAuth(allowedRoles?: UserRole[]) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    redirect("/admin")
  }

  return session
}
