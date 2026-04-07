import { prisma } from "@/lib/prisma"
import type { TaskStatus } from "@prisma/client"

export async function getTasksByUnit(unitId: string) {
  return prisma.unitTask.findMany({
    where: { unitId },
    select: {
      id: true,
      unitId: true,
      taskName: true,
      description: true,
      photoUrl: true,
      photoAfterUrl: true,
      price: true,
      taskStatus: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "asc" },
  })
}

export async function createTask(data: {
  unitId: string
  taskName: string
  description?: string | null
  photoUrl?: string | null
  photoAfterUrl?: string | null
  price?: number | null
  taskStatus: TaskStatus
}) {
  return prisma.unitTask.create({ data })
}

export async function updateTask(
  id: string,
  data: {
    taskName: string
    description?: string | null
    photoUrl?: string | null
    photoAfterUrl?: string | null
    price?: number | null
    taskStatus: TaskStatus
  }
) {
  return prisma.unitTask.update({ where: { id }, data })
}

export async function updatePayment(
  unitId: string,
  data: {
    paymentMethod: import("@prisma/client").PaymentMethod
    paidAmount: number
    totalPrice: number
    discountType?: "NOMINAL" | "PERCENTAGE" | null
    discountValue?: number
  }
) {
  const discountAmount =
    data.discountType === "PERCENTAGE"
      ? Math.round((data.totalPrice * (data.discountValue ?? 0)) / 100)
      : (data.discountValue ?? 0)
  const afterDiscount = Math.max(0, data.totalPrice - discountAmount)

  const paymentStatus =
    data.paidAmount === 0
      ? "UNPAID"
      : data.paidAmount >= afterDiscount
      ? "PAID"
      : "PARTIAL"

  return prisma.workshopUnit.update({
    where: { id: unitId },
    data: {
      paymentMethod: data.paymentMethod,
      paidAmount: data.paidAmount,
      paymentStatus,
      discountType: data.discountType ?? null,
      discountValue: data.discountValue ?? 0,
    },
  })
}

export async function updateTaskStatus(id: string, taskStatus: TaskStatus) {
  return prisma.unitTask.update({ where: { id }, data: { taskStatus } })
}

export async function markTaskComplete(id: string, photoAfterUrl: string | null) {
  return prisma.unitTask.update({
    where: { id },
    data: { taskStatus: "COMPLETED", photoAfterUrl },
  })
}

export async function deleteTask(id: string) {
  return prisma.unitTask.delete({ where: { id } })
}
