"use server"

import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"
import { ReceiptSchema } from "@/lib/validators/receipt"
import { revalidatePath } from "next/cache"
import type { ActionResult } from "@/types"

export async function createReceiptAction(formData: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAuth()
  const parsed = ReceiptSchema.safeParse(formData)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }

  const d = parsed.data
  const regional = session.user.role === "REGIONAL_ADMIN" ? session.user.regional! : d.regional

  const receipt = await prisma.receipt.create({
    data: {
      ...d,
      regional,
      plateNumber: d.plateNumber?.toUpperCase() || null,
      itemDesc: d.itemDesc || null,
      notes: d.notes || null,
    },
  })
  revalidatePath("/admin/receipts")
  return { success: true, data: { id: receipt.id } }
}

export async function deleteReceiptAction(id: string): Promise<ActionResult> {
  const session = await requireAuth()
  const existing = await prisma.receipt.findUnique({ where: { id }, include: { unit: { select: { id: true } } } })
  if (!existing) return { success: false, error: "Tanda terima tidak ditemukan" }
  if (!canAccessUnit(session, existing.regional)) {
    return { success: false, error: "Tidak memiliki akses ke tanda terima ini" }
  }
  if (existing.unit) return { success: false, error: "Tanda terima ini sudah terhubung ke unit. Hapus unitnya dulu jika memang ingin menghapus." }
  await prisma.receipt.delete({ where: { id } })
  revalidatePath("/admin/receipts")
  return { success: true, data: undefined }
}
