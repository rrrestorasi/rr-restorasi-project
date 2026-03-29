import { prisma } from "@/lib/prisma"
import { computeOverallStatus } from "@/lib/utils/status"
import type { Regional } from "@prisma/client"

export async function getDashboardStats(regional?: Regional) {
  const where = regional ? { regional } : {}

  const units = await prisma.workshopUnit.findMany({
    where,
    select: {
      regional: true,
      tasks: { select: { taskStatus: true } },
    },
  })

  const total = units.length
  const completed = units.filter(
    (u) => computeOverallStatus(u.tasks) === "COMPLETED"
  ).length
  const pending = total - completed

  // Per-regional breakdown (only for Super Admin)
  const byRegional = ["JKT", "SBY", "BALI"].map((r) => {
    const regionUnits = units.filter((u) => u.regional === r)
    const regionCompleted = regionUnits.filter(
      (u) => computeOverallStatus(u.tasks) === "COMPLETED"
    ).length
    return {
      regional: r,
      total: regionUnits.length,
      completed: regionCompleted,
      pending: regionUnits.length - regionCompleted,
    }
  })

  return { total, completed, pending, byRegional }
}

export async function getMonthlyUnits(
  year: number,
  month: number | undefined,
  regional?: Regional
) {
  const start = month ? new Date(year, month - 1, 1) : new Date(year, 0, 1)
  const end   = month ? new Date(year, month, 1)     : new Date(year + 1, 0, 1)

  const where = {
    ...(regional ? { regional } : {}),
    entryDate: { gte: start, lt: end },
  }

  return prisma.workshopUnit.findMany({
    where,
    select: {
      id: true,
      ownerName: true,
      phone: true,
      plateNumber: true,
      unitBrand: true,
      unitModel: true,
      regional: true,
      entryDate: true,
      estimatedExit: true,
      tasks: { select: { taskName: true, taskStatus: true }, orderBy: { createdAt: "asc" } },
      _count: { select: { tasks: true } },
    },
    orderBy: { entryDate: "asc" },
  })
}
