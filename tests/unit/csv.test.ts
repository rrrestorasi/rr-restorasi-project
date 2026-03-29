import { describe, it, expect } from "vitest"
import { escapeCSV } from "@/lib/utils/csv"

describe("escapeCSV — formula injection prevention", () => {
  it("prefixes = with a space to prevent Excel formula", () => {
    expect(escapeCSV("=SUM(A1:A10)")).toBe(" =SUM(A1:A10)")
  })

  it("prefixes + with a space", () => {
    expect(escapeCSV("+SUM(A1)")).toBe(" +SUM(A1)")
  })

  it("prefixes - with a space", () => {
    expect(escapeCSV("-1000")).toBe(" -1000")
  })

  it("prefixes @ with a space", () => {
    expect(escapeCSV("@domain.com")).toBe(" @domain.com")
  })

  it("prefixes | with a space", () => {
    expect(escapeCSV("|pipe")).toBe(" |pipe")
  })

  it("does not prefix safe strings", () => {
    expect(escapeCSV("Normal text")).toBe("Normal text")
  })

  it("does not prefix numeric values", () => {
    expect(escapeCSV(42)).toBe("42")
    expect(escapeCSV(0)).toBe("0")
  })
})

describe("escapeCSV — CSV quoting", () => {
  it("wraps in quotes when value contains a comma", () => {
    expect(escapeCSV("Has, comma")).toBe('"Has, comma"')
  })

  it("wraps in quotes and escapes double quotes", () => {
    expect(escapeCSV('Say "hello"')).toBe('"Say ""hello"""')
  })

  it("wraps in quotes when value contains a newline", () => {
    expect(escapeCSV("Line1\nLine2")).toBe('"Line1\nLine2"')
  })

  it("quotes formula-prefixed values that also contain commas", () => {
    expect(escapeCSV("=SUM(A,B)")).toBe('" =SUM(A,B)"')
  })
})

describe("escapeCSV — null/undefined handling", () => {
  it("returns empty string for null", () => {
    expect(escapeCSV(null)).toBe("")
  })

  it("returns empty string for undefined", () => {
    expect(escapeCSV(undefined)).toBe("")
  })
})
