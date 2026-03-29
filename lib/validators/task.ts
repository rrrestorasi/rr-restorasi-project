import { z } from "zod"

export const TaskSchema = z.object({
  taskName: z.string().min(1, "Nama pengerjaan wajib diisi"),
  description: z.string().optional(),
  photoUrl: z
    .string()
    .url("URL foto tidak valid")
    .optional()
    .or(z.literal("")),
  taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
})

export const TaskStatusSchema = z.object({
  taskStatus: z.enum(["PENDING", "COMPLETED"] as const),
})

export type TaskInput = z.infer<typeof TaskSchema>
