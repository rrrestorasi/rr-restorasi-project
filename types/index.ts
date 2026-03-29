import { Regional, TaskStatus, UserRole } from "@prisma/client"

export type { Regional, TaskStatus, UserRole }

/** Public-facing unit data — structurally cannot contain private fields */
export type PublicUnit = {
  id: string
  unitBrand: string
  unitModel: string
  /** Partially masked plate number, e.g. "B 12•• XY". Raw plate never leaves server. */
  maskedPlateNumber: string
  regional: Regional
  estimatedExit: Date
  tasks: PublicTask[]
  overallStatus: "PENDING" | "COMPLETED"
}

/** Public-facing task data */
export type PublicTask = {
  id: string
  taskName: string
  description: string | null
  photoUrl: string | null
  taskStatus: TaskStatus
}

/** Admin-facing unit data including private fields */
export type AdminUnit = {
  id: string
  ownerName: string
  phone: string
  plateNumber: string
  unitBrand: string
  unitModel: string
  regional: Regional
  entryDate: Date
  estimatedExit: Date
  createdAt: Date
  updatedAt: Date
  tasks: AdminTask[]
  overallStatus: "PENDING" | "COMPLETED"
  _count: { tasks: number }
}

/** Admin-facing task data */
export type AdminTask = {
  id: string
  unitId: string
  taskName: string
  description: string | null
  photoUrl: string | null
  taskStatus: TaskStatus
  createdAt: Date
  updatedAt: Date
}

/** TV display data — subset of PublicUnit */
export type TVUnit = {
  id: string
  unitBrand: string
  unitModel: string
  regional: Regional
  estimatedExit: Date
  overallStatus: "PENDING" | "COMPLETED"
  taskCount: number
  completedTaskCount: number
}

/** Paginated response */
export type PaginatedResult<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** Server action response */
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string }
