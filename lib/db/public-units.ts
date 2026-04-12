import { prisma } from "@/lib/prisma"
import { computeOverallStatus } from "@/lib/utils/status"
import type { Regional } from "@prisma/client"
import type { PublicUnit } from "@/types"

const PUBLIC_SELECT = {
  id: true,
  unitBrand: true,
  unitModel: true,
  plateNumber: true,
  regional: true,
  estimatedExit: true,
  tasks: {
    select: {
      id: true,
      taskName: true,
      description: true,
      photoUrl: true,
      photoAfterUrl: true,
      taskStatus: true,
    },
  },
} as const

type RawUnit = {
  id: string
  unitBrand: string
  unitModel: string
  plateNumber: string
  regional: import("@prisma/client").Regional
  estimatedExit: Date
  tasks: PublicUnit["tasks"]
}

function toPublicUnit(raw: RawUnit): PublicUnit {
  return {
    ...raw,
    overallStatus: computeOverallStatus(raw.tasks),
  }
}

export async function getPublicUnits(regional: Regional): Promise<PublicUnit[]> {
  const raw = await prisma.workshopUnit.findMany({
    where: { regional },
    select: PUBLIC_SELECT,
    orderBy: { estimatedExit: "asc" },
  })

  const units = raw.map(toPublicUnit)

  // Sort: PENDING (in progress) selalu duluan, COMPLETED di bawah.
  // Dalam grup yang sama, urutkan by estimatedExit ascending.
  units.sort((a, b) => {
    const aScore = a.overallStatus === "PENDING" ? 0 : 1
    const bScore = b.overallStatus === "PENDING" ? 0 : 1
    if (aScore !== bScore) return aScore - bScore
    return new Date(a.estimatedExit).getTime() - new Date(b.estimatedExit).getTime()
  })

  return units
}

export async function findUnitByPlate(
  plate: string
): Promise<{ id: string; regional: string } | null> {
  const normalized = plate.replace(/\s+/g, " ").trim().toUpperCase()
  const unit = await prisma.workshopUnit.findFirst({
    where: { plateNumber: { equals: normalized, mode: "insensitive" } },
    select: { id: true, regional: true },
    orderBy: { createdAt: "desc" },
  })
  return unit ?? null
}

export async function getPublicUnitById(id: string): Promise<PublicUnit | null> {
  const raw = await prisma.workshopUnit.findUnique({
    where: { id },
    select: PUBLIC_SELECT,
  })
  if (!raw) return null
  return toPublicUnit(raw)
}
