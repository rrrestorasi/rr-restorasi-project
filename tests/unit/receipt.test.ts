import { describe, it, expect } from "vitest"
import { ReceiptSchema, receiptNumber } from "@/lib/validators/receipt"

const base = {
  regional: "JKT",
  customerName: "Budi",
  phone: "081234567",
  vehicleType: "Toyota Avanza",
  receivedDate: "2026-11-30",
}

describe("ReceiptSchema", () => {
  it("UNIT requires plate number", () => {
    expect(ReceiptSchema.safeParse({ ...base, type: "UNIT" }).success).toBe(false)
    expect(ReceiptSchema.safeParse({ ...base, type: "UNIT", plateNumber: "B 1234 ABC" }).success).toBe(true)
  })

  it("BARANG requires item description, plate optional", () => {
    expect(ReceiptSchema.safeParse({ ...base, type: "BARANG", plateNumber: "" }).success).toBe(false)
    expect(ReceiptSchema.safeParse({ ...base, type: "BARANG", plateNumber: "", itemDesc: "2 velg" }).success).toBe(true)
  })

  it("formats receipt number", () => {
    expect(receiptNumber({ regional: "SBY", number: 42 })).toBe("TT/SBY/00042")
  })
})
