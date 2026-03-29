import { prisma } from "@/lib/prisma"
import { computeOverallStatus } from "@/lib/utils/status"
import { maskPlateNumber } from "@/lib/utils/plate"
import type { Regional } from "@prisma/client"
import type { PublicUnit } from "@/types"

// Fetches plateNumber internally for masking — raw value never returned to caller
const PUBLIC_SELECT = {
  id: true,
  unitBrand: true,
  unitModel: true,
  plateNumber: true, // fetched only to produce maskedPlateNumber
  regional: true,
  estimatedExit: true,
  tasks: {
    select: {
      id: true,
      taskName: true,
      description: true,
      photoUrl: true,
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
  const { plateNumber, ...rest } = raw
  return {
    ...rest,
    maskedPlateNumber: maskPlateNumber(plateNumber),
    overallStatus: computeOverallStatus(rest.tasks),
  }
}

export async function getPublicUnits(regional: Regional): Promise<PublicUnit[]> {
  const raw = await prisma.workshopUnit.findMany({
    where: { regional },
    select: PUBLIC_SELECT,
    orderBy: { estimatedExit: "asc" },
  })

  return raw.map(toPublicUnit)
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
