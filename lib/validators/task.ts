import { z } from "zod"

export const TaskSchema = z
  .object({
    taskName: z.string().min(1, "Nama pengerjaan wajib diisi"),
    description: z.string().optional(),
    photoUrl: z.string().url("URL foto tidak valid").optional().or(z.literal("")),
    photoAfterUrl: z.string().url("URL foto tidak valid").optional().or(z.literal("")),
    taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
    price: z.string().optional(),
    // Flag to skip photo validation for legacy tasks (edit mode with no existing photo)
    skipPhotoValidation: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.skipPhotoValidation) return
    if (!val.photoUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["photoUrl"],
        message: "Foto before wajib diupload",
      })
    }
  })

export const TaskStatusSchema = z.object({
  taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
})

export const AdjustmentItemSchema = z.object({
  label: z.string().min(1, "Label penyesuaian wajib diisi"),
  type: z.enum(["ADD", "DEDUCT"] as const),
  value: z.coerce.number().int().min(0, "Nilai harus positif"),
  order: z.coerce.number().int().min(0).default(0),
})

export const PaymentSchema = z.object({
  paymentMethod: z.enum(["CASH", "BANK_TRANSFER"] as const),
  paidAmount: z.coerce.number().int().min(0, "Jumlah bayar tidak valid"),
  adjustments: z.array(AdjustmentItemSchema).default([]),
})

export type TaskInput = z.infer<typeof TaskSchema>
export type PaymentInput = z.infer<typeof PaymentSchema>
