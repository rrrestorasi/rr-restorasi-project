import { Regional, TaskStatus, UserRole, PaymentStatus, PaymentMethod } from "@prisma/client"

export type { Regional, TaskStatus, UserRole, PaymentStatus, PaymentMethod }

export type AdjustmentType = "ADD" | "DEDUCT"

/** Public-facing unit data — structurally cannot contain private fields */
export type PublicUnit = {
  id: string
  unitBrand: string
  unitModel: string
  plateNumber: string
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
  photoAfterUrl: string | null
  taskStatus: TaskStatus
}

/** Adjustment line item for payment (add/deduct) */
export type UnitAdjustment = {
  id: string
  unitId: string
  label: string
  type: AdjustmentType
  value: number
  order: number
  createdAt: Date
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
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod | null
  paidAmount: number
  receiptId: string | null
  adjustments: UnitAdjustment[]
  createdAt: Date
  updatedAt: Date
  tasks: AdminTask[]
  overallStatus: "PENDING" | "COMPLETED"
  _count: { tasks: number }
  /** Hanya diisi di daftar unit */
  invoiceNo?: string
  /** Total tagihan (task + penyesuaian); hanya di daftar unit */
  total?: number
}

/** Admin-facing task data */
export type AdminTask = {
  id: string
  unitId: string
  taskName: string
  description: string | null
  photoUrl: string | null
  photoAfterUrl: string | null
  price: number | null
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
