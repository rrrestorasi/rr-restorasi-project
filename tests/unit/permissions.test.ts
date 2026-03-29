import { describe, it, expect } from "vitest"
import { canAccessUnit, scopedRegional } from "@/lib/permissions"
import type { Session } from "next-auth"

function makeSession(role: "SUPER_ADMIN" | "REGIONAL_ADMIN", regional?: "JKT" | "SBY" | "BALI"): Session {
  return {
    user: {
      id: "test-id",
      email: "test@test.com",
      name: "Test User",
      role,
      regional: regional ?? null,
    },
    expires: "2099-01-01T00:00:00.000Z",
  } as unknown as Session
}

describe("canAccessUnit", () => {
  it("SUPER_ADMIN can access any regional unit — JKT", () => {
    expect(canAccessUnit(makeSession("SUPER_ADMIN"), "JKT")).toBe(true)
  })

  it("SUPER_ADMIN can access any regional unit — SBY", () => {
    expect(canAccessUnit(makeSession("SUPER_ADMIN"), "SBY")).toBe(true)
  })

  it("SUPER_ADMIN can access any regional unit — BALI", () => {
    expect(canAccessUnit(makeSession("SUPER_ADMIN"), "BALI")).toBe(true)
  })

  it("REGIONAL_ADMIN JKT can access JKT unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "JKT"), "JKT")).toBe(true)
  })

  it("REGIONAL_ADMIN JKT cannot access SBY unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "JKT"), "SBY")).toBe(false)
  })

  it("REGIONAL_ADMIN JKT cannot access BALI unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "JKT"), "BALI")).toBe(false)
  })

  it("REGIONAL_ADMIN SBY cannot access JKT unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "SBY"), "JKT")).toBe(false)
  })

  it("REGIONAL_ADMIN SBY can access SBY unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "SBY"), "SBY")).toBe(true)
  })

  it("REGIONAL_ADMIN BALI cannot access SBY unit", () => {
    expect(canAccessUnit(makeSession("REGIONAL_ADMIN", "BALI"), "SBY")).toBe(false)
  })
})

describe("scopedRegional", () => {
  it("returns undefined for SUPER_ADMIN (no filter)", () => {
    expect(scopedRegional(makeSession("SUPER_ADMIN"))).toBeUndefined()
  })

  it("returns JKT for REGIONAL_ADMIN JKT", () => {
    expect(scopedRegional(makeSession("REGIONAL_ADMIN", "JKT"))).toBe("JKT")
  })

  it("returns SBY for REGIONAL_ADMIN SBY", () => {
    expect(scopedRegional(makeSession("REGIONAL_ADMIN", "SBY"))).toBe("SBY")
  })

  it("returns BALI for REGIONAL_ADMIN BALI", () => {
    expect(scopedRegional(makeSession("REGIONAL_ADMIN", "BALI"))).toBe("BALI")
  })
})
