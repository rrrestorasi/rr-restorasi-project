"use server"

import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/session"
import { canAccessUnit, scopedRegional } from "@/lib/permissions"
import { createUnit, updateUnit, deleteUnit, getUnitById } from "@/lib/db/units"
import { UnitSchema } from "@/lib/validators/unit"
import { revalidatePath } from "next/cache"
import type { ActionResult } from "@/types"

export async function createUnitAction(formData: unknown, receiptId?: string): Promise<ActionResult<{ id: string }>> {
  const session = await requireAuth()
  const parsed = UnitSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const data = parsed.data
  const regional = session.user.role === "REGIONAL_ADMIN"
    ? session.user.regional!
    : data.regional

  if (receiptId) {
    const receipt = await prisma.receipt.findUnique({ where: { id: receiptId }, select: { type: true, regional: true, unit: { select: { id: true } } } })
    if (!receipt || receipt.type !== "UNIT") return { success: false, error: "Tanda terima tidak ditemukan" }
    if (!canAccessUnit(session, receipt.regional)) return { success: false, error: "Tidak memiliki akses ke tanda terima ini" }
    if (receipt.unit) return { success: false, error: "Tanda terima ini sudah dibuatkan unit" }
  }

  const unit = await createUnit({ ...data, regional, receiptId })
  revalidatePath("/admin/units")
  if (receiptId) revalidatePath("/admin/receipts")
  return { success: true, data: { id: unit.id } }
}

export async function updateUnitAction(id: string, formData: unknown): Promise<ActionResult> {
  const session = await requireAuth()

  const existing = await getUnitById(id)
  if (!existing) return { success: false, error: "Unit tidak ditemukan" }
  if (!canAccessUnit(session, existing.regional)) {
    return { success: false, error: "Tidak memiliki akses ke unit ini" }
  }

  const parsed = UnitSchema.safeParse(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const data = parsed.data
  const regional = session.user.role === "REGIONAL_ADMIN"
    ? session.user.regional!
    : data.regional

  await updateUnit(id, { ...data, regional })
  revalidatePath("/admin/units")
  revalidatePath(`/admin/units/${id}`)
  return { success: true, data: undefined }
}

export async function deleteUnitAction(id: string): Promise<ActionResult> {
  const session = await requireAuth()

  const existing = await getUnitById(id)
  if (!existing) return { success: false, error: "Unit tidak ditemukan" }
  if (!canAccessUnit(session, existing.regional)) {
    return { success: false, error: "Tidak memiliki akses ke unit ini" }
  }

  await deleteUnit(id)
  revalidatePath("/admin/units")
  return { success: true, data: undefined }
}

export async function getUnitsAction(page = 1) {
  const session = await requireAuth()
  const regional = scopedRegional(session)
  const { getUnits } = await import("@/lib/db/units")
  return getUnits({ regional, page })
}
