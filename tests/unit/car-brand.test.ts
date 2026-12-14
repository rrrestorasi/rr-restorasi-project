import { describe, it, expect } from "vitest"
import { carBrand, splitVehicle } from "@/lib/utils/car-brand"

describe("carBrand", () => {
  it("normalises nicknames, typos and case", () => {
    for (const b of ["Mercy", "Mercedes Benz ", "Mersedez Benz", "Mercedenz Benz", "Mercedez Benz", "Mercedes"]) expect(carBrand(b)).toBe("Mercedes-Benz")
    expect(carBrand("Bmw ")).toBe("BMW")
    expect(carBrand("Vw")).toBe("Volkswagen")
    expect(carBrand("Mistubishi")).toBe("Mitsubishi")
    expect(carBrand("Toyotq")).toBe("Toyota")
    expect(carBrand("Izusu ")).toBe("Isuzu")
    expect(carBrand("Range rover", "Congleton")).toBe("Land Rover")
  })
  it("sub-brands win over the parent", () => {
    expect(carBrand("Toyota", "Lexus")).toBe("Lexus")
    expect(carBrand("Mini Cooper", "F60")).toBe("Mini")
    expect(carBrand("Toyota", "Land Cruiser")).toBe("Toyota")
  })
  it("recognises chassis / series codes when the brand is missing", () => {
    expect(carBrand("W212")).toBe("Mercedes-Benz")
    expect(carBrand("-", "w124 E320")).toBe("Mercedes-Benz")
    expect(carBrand("", "GLC 200")).toBe("Mercedes-Benz")
    expect(carBrand("F07")).toBe("BMW")
    expect(carBrand("-", " F 30 ")).toBe("BMW")
    expect(carBrand("-", "528 i")).toBe("BMW")
    expect(carBrand("E46")).toBe("BMW")
  })
  it("recognises common models", () => {
    expect(carBrand("-", "Alphard")).toBe("Toyota")
    expect(carBrand("-", "CRV")).toBe("Honda")
    expect(carBrand("-", "X Trail")).toBe("Nissan")
    expect(carBrand("-", "CX-5")).toBe("Mazda")
  })
  it("falls back to the typed brand, or Lainnya", () => {
    expect(carBrand("-", "-")).toBe("Lainnya")
    expect(carBrand("tata", "nano")).toBe("Tata")
  })
})

describe("splitVehicle", () => {
  it.each([
    ["Toyota Avanza", "Toyota", "Avanza"],
    ["mercy  C200", "Mercedes-Benz", "C200"],
    ["BMW 320i", "BMW", "320i"],
    ["Alphard 2020", "Toyota", "Alphard 2020"],
    ["Esemka Bima", "Esemka", "Bima"],
    ["-", "", "-"],
  ])("%s → %s / %s", (v, brand, model) => {
    expect(splitVehicle(v)).toEqual({ brand, model })
  })
})
