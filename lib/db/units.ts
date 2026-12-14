import { monthRange, monthColumn, payWhere, type MonthField, type PayFilter, type UnitSort } from "@/lib/db/unit-sort"
import { prisma } from "@/lib/prisma"
import { tokenWhere } from "@/lib/utils/search"
import { computeOverallStatus } from "@/lib/utils/status"
import type { Regional } from "@prisma/client"
import type { AdminUnit, PaginatedResult } from "@/types"

const ADMIN_UNIT_SELECT = {
  id: true,
  ownerName: true,
  phone: true,
  plateNumber: true,
  unitBrand: true,
  unitModel: true,
  regional: true,
  entryDate: true,
  estimatedExit: true,
  paymentStatus: true,
  paymentMethod: true,
  paidAmount: true,
  createdAt: true,
  updatedAt: true,
  receiptId: true,
  tasks: {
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
  },
  adjustments: {
    select: {
      id: true,
      unitId: true,
      label: true,
      type: true,
      value: true,
      order: true,
      createdAt: true,
    },
    orderBy: { order: "asc" as const },
  },
  _count: { select: { tasks: true } },
} as const

function toAdminUnit(raw: Awaited<ReturnType<typeof prisma.workshopUnit.findMany>>[number] & {
  tasks: { id: string; unitId: string; taskName: string; description: string | null; photoUrl: string | null; photoAfterUrl: string | null; price: number | null; taskStatus: import("@prisma/client").TaskStatus; createdAt: Date; updatedAt: Date }[]
  adjustments: { id: string; unitId: string; label: string; type: "ADD" | "DEDUCT"; value: number; order: number; createdAt: Date }[]
  _count: { tasks: number }
  paymentStatus: import("@prisma/client").PaymentStatus
  paymentMethod: import("@prisma/client").PaymentMethod | null
  paidAmount: number
}): AdminUnit {
  return {
    ...raw,
    overallStatus: computeOverallStatus(raw.tasks),
  }
}

export async function getUnits({
  regional,
  status,
  q,
  month,
  monthBy = "entry",
  pay = "",
  sort = "recent",
  page = 1,
  pageSize = 12,
}: {
  regional?: Regional
  status?: "PENDING" | "COMPLETED"
  q?: string
  month?: string
  monthBy?: MonthField
  pay?: PayFilter
  sort?: UnitSort
  page?: number
  pageSize?: number
}): Promise<PaginatedResult<AdminUnit>> {
  const range = monthRange(month)
  const statusWhere =
    status === "COMPLETED"
      ? { AND: [{ tasks: { some: {} } }, { NOT: { tasks: { some: { taskStatus: "PENDING" as const } } } }] }
      : status === "PENDING"
      ? { OR: [{ tasks: { none: {} } }, { tasks: { some: { taskStatus: "PENDING" as const } } }] }
      : {}

  const where = {
    AND: [
      regional ? { regional } : {},
      statusWhere,
      payWhere(pay),
      tokenWhere(q, ["plateNumber", "ownerName", "unitBrand", "unitModel", "phone"], "plateNumber"),
      range ? { [monthColumn(monthBy)]: { gte: range[0], lt: range[1] } } : {},
    ],
  }
  const orderBy = [
    sort === "entry_desc" ? { entryDate: "desc" as const }
    : sort === "entry_asc" ? { entryDate: "asc" as const }
    : sort === "exit_asc" ? { estimatedExit: "asc" as const }
    : sort === "exit_desc" ? { estimatedExit: "desc" as const }
    : {},
    { createdAt: "desc" as const },
  ].filter((o) => Object.keys(o).length)

  const [raw, total] = await Promise.all([
    prisma.workshopUnit.findMany({
      where,
      select: ADMIN_UNIT_SELECT,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.workshopUnit.count({ where }),
  ])

  return {
    data: raw.map(toAdminUnit),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

export async function getUnitById(id: string): Promise<AdminUnit | null> {
  const raw = await prisma.workshopUnit.findUnique({
    where: { id },
    select: ADMIN_UNIT_SELECT,
  })
  if (!raw) return null
  return toAdminUnit(raw)
}

export async function createUnit(data: {
  ownerName: string
  phone: string
  plateNumber: string
  unitBrand: string
  unitModel: string
  regional: Regional
  entryDate: Date
  estimatedExit: Date
  receiptId?: string
}) {
  return prisma.workshopUnit.create({ data })
}

export async function updateUnit(
  id: string,
  data: {
    ownerName: string
    phone: string
    plateNumber: string
    unitBrand: string
    unitModel: string
    regional: Regional
    entryDate: Date
    estimatedExit: Date
  }
) {
  return prisma.workshopUnit.update({ where: { id }, data })
}

export async function deleteUnit(id: string) {
  return prisma.workshopUnit.delete({ where: { id } })
}
