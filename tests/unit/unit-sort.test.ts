import { describe, it, expect } from "vitest"
import { monthRange, parseUnitSort } from "@/lib/db/unit-sort"

describe("unit list sort & month", () => {
  it("month range is the WIB calendar month", () => {
    const [a, b] = monthRange("2026-11")!
    expect(a.toISOString()).toBe("2026-10-31T17:00:00.000Z") // 1 Nov 00:00 WIB
    expect(b.toISOString()).toBe("2026-11-30T17:00:00.000Z") // 1 Des 00:00 WIB
    expect(monthRange("2026-12")![1].toISOString()).toBe("2026-12-31T17:00:00.000Z")
    expect(monthRange("2026-13")).toBeNull()
    expect(monthRange("x")).toBeNull()
  })
  it("unknown sort falls back to recent", () => {
    expect(parseUnitSort("exit_asc")).toBe("exit_asc")
    expect(parseUnitSort("drop table")).toBe("recent")
    expect(parseUnitSort(undefined)).toBe("recent")
  })
})
