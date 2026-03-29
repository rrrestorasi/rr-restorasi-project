import { describe, it, expect } from "vitest"
import { maskPlateNumber } from "@/lib/utils/plate"

describe("maskPlateNumber", () => {
  it("masks middle digits of standard 4-digit plate", () => {
    expect(maskPlateNumber("B 1234 XY")).toBe("B 12•• XY")
  })

  it("masks middle digits with 3-letter suffix", () => {
    expect(maskPlateNumber("L 5678 ABC")).toBe("L 56•• ABC")
  })

  it("masks 3-digit number (ceil(3/2)=2 shown, 1 masked)", () => {
    expect(maskPlateNumber("DK 123 AB")).toBe("DK 12• AB")
  })

  it("masks 2-digit number", () => {
    expect(maskPlateNumber("B 12 XY")).toBe("B 1• XY")
  })

  it("trims surrounding whitespace", () => {
    expect(maskPlateNumber(" B 1234 XY ")).toBe("B 12•• XY")
  })

  it("masks short fallback plates", () => {
    const result = maskPlateNumber("B")
    expect(result).toBe("•")
  })

  it("masked output contains bullet characters", () => {
    const result = maskPlateNumber("B 1234 XY")
    expect(result).toContain("•")
  })

  it("does not expose full numeric portion in output", () => {
    const result = maskPlateNumber("B 1234 XY")
    // "34" should not appear — only "12" is shown
    expect(result).not.toContain("34")
  })

  it("keeps region prefix fully visible", () => {
    expect(maskPlateNumber("DK 1234 AB")).toMatch(/^DK/)
  })

  it("keeps suffix fully visible", () => {
    expect(maskPlateNumber("B 1234 XY")).toMatch(/XY$/)
  })
})
