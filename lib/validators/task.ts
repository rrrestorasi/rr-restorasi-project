import { z } from "zod"

export const TaskSchema = z.object({
  taskName: z.string().min(1, "Nama pengerjaan wajib diisi"),
  description: z.string().optional(),
  photoUrl: z
    .string()
    .url("URL foto tidak valid")
    .optional()
    .or(z.literal("")),
  photoAfterUrl: z
    .string()
    .url("URL foto tidak valid")
    .optional()
    .or(z.literal("")),
  taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
  price: z.string().optional(),
})

export const TaskStatusSchema = z.object({
  taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
})

export const PaymentSchema = z.object({
  paymentMethod: z.enum(["CASH", "BANK_TRANSFER"] as const),
  paidAmount: z.coerce.number().int().min(0, "Jumlah bayar tidak valid"),
})

export type TaskInput = z.infer<typeof TaskSchema>
export type PaymentInput = z.infer<typeof PaymentSchema>
