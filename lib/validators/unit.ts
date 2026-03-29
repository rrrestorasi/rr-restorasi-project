import { z } from "zod"

export const UnitSchema = z.object({
  ownerName: z.string().min(1, "Nama pemilik wajib diisi"),
  phone: z.string().min(8, "Nomor HP minimal 8 karakter"),
  plateNumber: z.string().min(4, "Nomor polisi minimal 4 karakter"),
  unitBrand: z.string().min(1, "Merk kendaraan wajib diisi"),
  unitModel: z.string().min(1, "Model kendaraan wajib diisi"),
  regional: z.enum(["JKT", "SBY", "BALI"] as const, {
    message: "Pilih regional yang valid",
  }),
  entryDate: z.coerce.date(),
  estimatedExit: z.coerce.date(),
})

export type UnitInput = z.infer<typeof UnitSchema>
