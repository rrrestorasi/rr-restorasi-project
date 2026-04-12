"use server"

import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { getUnitById } from "@/lib/db/units"
import { createTask, updateTask, updateTaskStatus, markTaskComplete, deleteTask, updatePayment } from "@/lib/db/tasks"
import { TaskSchema, PaymentSchema } from "@/lib/validators/task"
import { revalidatePath } from "next/cache"
import type { ActionResult } from "@/types"
import type { TaskStatus } from "@prisma/client"

async function assertUnitAccess(unitId: string) {
  const session = await requireAuth()
  const unit = await getUnitById(unitId)
  if (!unit) return { error: "Unit tidak ditemukan" as const, session: null, unit: null }
  if (!canAccessUnit(session, unit.regional)) {
    return { error: "Tidak memiliki akses ke unit ini" as const, session: null, unit: null }
  }
  return { error: null, session, unit }
}

export async function createTaskAction(
  unitId: string,
  formData: unknown
): Promise<ActionResult> {
  const { error } = await assertUnitAccess(unitId)
  if (error) return { success: false, error }

  const parsed = TaskSchema.safeParse(formData)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }

  const { taskStatus, price, skipPhotoValidation: _, ...rest } = parsed.data
  await createTask({
    unitId,
    taskStatus: taskStatus as TaskStatus,
    ...rest,
    photoUrl: rest.photoUrl || null,
    photoAfterUrl: rest.photoAfterUrl || null,
    description: rest.description || null,
    price: price ? parseInt(price, 10) : null,
  })

  revalidatePath(`/admin/units/${unitId}`)
  return { success: true, data: undefined }
}

export async function updateTaskAction(
  taskId: string,
  unitId: string,
  formData: unknown
): Promise<ActionResult> {
  const { error } = await assertUnitAccess(unitId)
  if (error) return { success: false, error }

  const parsed = TaskSchema.safeParse(formData)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }

  const { taskStatus, price, skipPhotoValidation: _, ...rest } = parsed.data
  await updateTask(taskId, {
    taskStatus: taskStatus as TaskStatus,
    ...rest,
    photoUrl: rest.photoUrl || null,
    photoAfterUrl: rest.photoAfterUrl || null,
    description: rest.description || null,
    price: price ? parseInt(price, 10) : null,
  })

  revalidatePath(`/admin/units/${unitId}`)
  return { success: true, data: undefined }
}

export async function updatePaymentAction(
  unitId: string,
  formData: unknown
): Promise<ActionResult> {
  const { error, unit } = await assertUnitAccess(unitId)
  if (error || !unit) return { success: false, error: error ?? "Unit tidak ditemukan" }

  const parsed = PaymentSchema.safeParse(formData)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }

  const subtotal = unit.tasks.reduce((sum, t) => sum + (t.price ?? 0), 0)

  await updatePayment(unitId, {
    paymentMethod: parsed.data.paymentMethod,
    paidAmount: parsed.data.paidAmount,
    adjustments: parsed.data.adjustments,
    subtotal,
  })

  revalidatePath(`/admin/units/${unitId}`)
  revalidatePath("/admin/units")
  return { success: true, data: undefined }
}

export async function markTaskCompleteAction(
  taskId: string,
  unitId: string,
  photoAfterUrl: string | null
): Promise<ActionResult> {
  const { error } = await assertUnitAccess(unitId)
  if (error) return { success: false, error }

  await markTaskComplete(taskId, photoAfterUrl)

  revalidatePath(`/admin/units/${unitId}`)
  revalidatePath("/admin/units")
  return { success: true, data: undefined }
}

export async function toggleTaskStatusAction(
  taskId: string,
  unitId: string,
  currentStatus: TaskStatus
): Promise<ActionResult> {
  const { error } = await assertUnitAccess(unitId)
  if (error) return { success: false, error }

  const newStatus: TaskStatus = currentStatus === "PENDING" ? "COMPLETED" : "PENDING"
  await updateTaskStatus(taskId, newStatus)

  revalidatePath(`/admin/units/${unitId}`)
  revalidatePath("/admin/units")
  return { success: true, data: undefined }
}

export async function deleteTaskAction(
  taskId: string,
  unitId: string
): Promise<ActionResult> {
  const { error } = await assertUnitAccess(unitId)
  if (error) return { success: false, error }

  await deleteTask(taskId)
  revalidatePath(`/admin/units/${unitId}`)
  revalidatePath("/admin/units")
  return { success: true, data: undefined }
}
