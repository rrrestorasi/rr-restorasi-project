"use server"

import { requireAuth } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { compare, hash } from "bcryptjs"
import { z } from "zod"
import type { ActionResult } from "@/types"

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password lama wajib diisi"),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Konfirmasi password tidak cocok",
  path: ["confirmPassword"],
})

export async function changePasswordAction(formData: unknown): Promise<ActionResult> {
  const session = await requireAuth()

  const parsed = ChangePasswordSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return { success: false, error: "User tidak ditemukan" }

  const isValid = await compare(parsed.data.currentPassword, user.password)
  if (!isValid) return { success: false, error: "Password lama tidak sesuai" }

  const hashed = await hash(parsed.data.newPassword, 12)
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } })

  return { success: true, data: undefined }
}
