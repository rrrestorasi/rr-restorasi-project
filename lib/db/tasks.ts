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
    subtotal: number
    adjustments: { label: string; type: "ADD" | "DEDUCT"; value: number; order: number }[]
  }
) {
  const adjustmentsNet = data.adjustments.reduce(
    (sum, a) => (a.type === "ADD" ? sum + a.value : sum - a.value),
    0
  )
  const total = Math.max(0, data.subtotal + adjustmentsNet)

  const paymentStatus =
    data.paidAmount === 0
      ? "UNPAID"
      : data.paidAmount >= total
      ? "PAID"
      : "PARTIAL"

  return prisma.$transaction([
    prisma.unitAdjustment.deleteMany({ where: { unitId } }),
    ...(data.adjustments.length > 0
      ? [prisma.unitAdjustment.createMany({
          data: data.adjustments.map((a) => ({
            unitId,
            label: a.label,
            type: a.type,
            value: a.value,
            order: a.order,
          })),
        })]
      : []),
    prisma.workshopUnit.update({
      where: { id: unitId },
      data: {
        paymentMethod: data.paymentMethod,
        paidAmount: data.paidAmount,
        paymentStatus,
      },
    }),
  ])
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
