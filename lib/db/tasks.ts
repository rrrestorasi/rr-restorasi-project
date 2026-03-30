import { prisma } from "@/lib/prisma"
import type { TaskStatus } from "@prisma/client"

export async function getTasksByUnit(unitId: string) {
  return prisma.unitTask.findMany({
    where: { unitId },
    orderBy: { createdAt: "asc" },
  })
}

export async function createTask(data: {
  unitId: string
  taskName: string
  description?: string | null
  photoUrl?: string | null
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
    taskStatus: TaskStatus
  }
) {
  return prisma.unitTask.update({ where: { id }, data })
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
