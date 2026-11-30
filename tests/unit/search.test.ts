import { describe, it, expect } from "vitest"
import { searchWords, plateParts, tokenWhere } from "@/lib/utils/search"

const c = (f: string, v: string) => ({ [f]: { contains: v, mode: "insensitive" } })

describe("searchWords / plateParts", () => {
  it("splits on whitespace, lowercases, drops junk", () => {
    expect(searchWords("  Siti  Rahayu - ")).toEqual(["siti", "rahayu"])
    expect(searchWords(undefined)).toEqual([])
  })
  it("splits a plate typed without spaces", () => {
    expect(plateParts("b1234abc")).toEqual(["b", "1234", "abc"])
    expect(plateParts("toyota")).toEqual(["toyota"])
  })
})

describe("tokenWhere", () => {
  it("plain word: any field", () => {
    expect(tokenWhere("siti", ["ownerName", "plateNumber"], "plateNumber")).toEqual({
      AND: [{ OR: [c("ownerName", "siti"), c("plateNumber", "siti")] }],
    })
  })
  it("mixed word: whole word anywhere, or all pieces in the plate field", () => {
    expect(tokenWhere("b5678", ["ownerName", "plateNumber"], "plateNumber")).toEqual({
      AND: [{
        OR: [
          c("ownerName", "b5678"),
          c("plateNumber", "b5678"),
          { AND: [c("plateNumber", "b"), c("plateNumber", "5678")] },
        ],
      }],
    })
  })
  it("empty query adds no filter", () => {
    expect(tokenWhere("  ", ["plateNumber"], "plateNumber")).toEqual({})
  })
})
