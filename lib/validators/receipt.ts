import { z } from "zod"

export const ReceiptSchema = z
  .object({
    type: z.enum(["UNIT", "BARANG"] as const, { message: "Pilih jenis penerimaan" }),
    regional: z.enum(["JKT", "SBY", "BALI"] as const, { message: "Pilih regional yang valid" }),
    customerName: z.string().trim().min(1, "Nama wajib diisi"),
    phone: z.string().trim().min(8, "Nomor HP minimal 8 karakter"),
    plateNumber: z.string().trim().optional(),
    vehicleType: z.string().trim().min(1, "Jenis mobil wajib diisi"),
    itemDesc: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    photoUrls: z.array(z.string().url()).max(10, "Maksimal 10 foto").default([]),
    receivedDate: z.coerce.date({ message: "Tanggal terima tidak valid" }),
  })
  .superRefine((d, ctx) => {
    if (d.type === "UNIT" && (d.plateNumber ?? "").length < 4) {
      ctx.addIssue({ code: "custom", path: ["plateNumber"], message: "Nomor polisi minimal 4 karakter" })
    }
    if (d.type === "BARANG" && !d.itemDesc) {
      ctx.addIssue({ code: "custom", path: ["itemDesc"], message: "Deskripsi barang wajib diisi" })
    }
  })

export type ReceiptInput = z.infer<typeof ReceiptSchema>

export function receiptNumber(r: { regional: string; number: number }) {
  return `TT/${r.regional}/${String(r.number).padStart(5, "0")}`
}
