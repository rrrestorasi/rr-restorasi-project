"use server"

import { requireAuth } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { hash } from "bcryptjs"
import { z } from "zod"
import { revalidatePath } from "next/cache"
import type { ActionResult } from "@/types"

const ResetPasswordSchema = z.object({
  newPassword: z.string().min(8, "Password minimal 8 karakter"),
})

export async function resetPasswordAction(
  userId: string,
  formData: unknown
): Promise<ActionResult> {
  await requireAuth(["SUPER_ADMIN"])

  const parsed = ResetPasswordSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return { success: false, error: "User tidak ditemukan" }

  const hashed = await hash(parsed.data.newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } })

  revalidatePath("/admin/users")
  return { success: true, data: undefined }
}

export async function getAllUsers() {
  await requireAuth(["SUPER_ADMIN"])
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      regional: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  })
}
