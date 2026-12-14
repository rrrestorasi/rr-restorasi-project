import { expect, test } from "vitest"
import { rupiah } from "@/lib/utils/rupiah"

test("rupiah tanpa spasi", () => {
  expect(rupiah(1000000)).toBe("Rp1.000.000")
  expect(rupiah(0)).toBe("Rp0")
  expect(rupiah(-5000)).toBe("-Rp5.000")
})
