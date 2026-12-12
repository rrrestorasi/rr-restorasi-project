import { describe, it, expect } from "vitest"
import { buildDashboard, unitTotal, shortDate, endOfMonth, type DashUnit } from "@/lib/db/dashboard"

// "now" = Mon 30 Nov 2026, 10:00 WIB (03:00 UTC)
const NOW = new Date("2026-11-30T03:00:00Z")

// entry at local WIB date/time
const at = (iso: string) => new Date(new Date(iso + "+07:00").getTime())
const unit = (iso: string, o: Partial<DashUnit> = {}): DashUnit => ({
  entryDate: at(iso),
  estimatedExit: new Date(at(iso).getTime() + 3 * 86_400_000), // leaves 3 days later
  paidAmount: 0,
  paymentStatus: "UNPAID",
  unitBrand: "Toyota",
  tasks: [{ price: 1_000_000, taskStatus: "PENDING" }],
  adjustments: [],
  ...o,
})

describe("unitTotal", () => {
  it("sums prices, applies adjustments, never negative", () => {
    expect(unitTotal({ tasks: [{ price: 5, taskStatus: "PENDING" }, { price: null, taskStatus: "PENDING" }], adjustments: [{ type: "ADD", value: 2 }, { type: "DEDUCT", value: 1 }] })).toBe(6)
    expect(unitTotal({ tasks: [{ price: 1, taskStatus: "PENDING" }], adjustments: [{ type: "DEDUCT", value: 5 }] })).toBe(0)
  })
})

describe("buildDashboard — month", () => {
  const units = [
    unit("2026-11-01T00:30:00", { paidAmount: 1_000_000, paymentStatus: "PAID" }), // UTC is still 31 Oct — must count as Nov (WIB)
    unit("2026-11-10T12:00:00", { unitBrand: " honda ", paidAmount: 400_000, paymentStatus: "PARTIAL" }),
    unit("2026-11-10T15:00:00", { unitBrand: "Honda" }),
    unit("2026-10-15T09:00:00"), // last month, before today's day-of-month → in prev-to-date
    unit("2026-10-31T09:00:00"), // last month, after day 30 → pace only, not prev-to-date
    unit("2026-12-02T09:00:00"), // future → ignored
  ]
  const d = buildDashboard(units, "month", NOW)

  it("KPIs compare to the same span last month", () => {
    expect(d.carsIn).toEqual({ now: 3, prev: 1 })
    expect(d.omset.now).toBe(3_000_000)
    expect(d.revenue.now).toBe(1_400_000)
    expect(d.outstanding.now).toBe(1_600_000)
  })
  it("series: 12 months ending this month", () => {
    expect(d.series).toHaveLength(12)
    expect(d.series.at(-1)).toMatchObject({ label: "Nov", omset: 3_000_000 })
    expect(d.series.at(-2)).toMatchObject({ label: "Okt", omset: 2_000_000 })
    expect(d.series[0].label).toBe("Des")
  })
  it("pace + calendar per WIB day", () => {
    expect(d.paceNow).toHaveLength(30)
    expect(d.paceNow[0]).toBe(1)
    expect(d.paceNow[9]).toBe(2)
    expect(d.pacePrev).toHaveLength(31)
    expect(d.pacePrev[30]).toBe(1)
    expect(d.calendar).toMatchObject({ year: 2026, month: 10 })
    expect(d.calendar.counts[9]).toBe(2)
  })
  it("payment + brands grouped case-insensitively", () => {
    expect(d.paymentStatus).toEqual([
      { label: "Lunas", value: 1 },
      { label: "Bayar Sebagian", value: 1 },
      { label: "Belum Bayar", value: 1 },
    ])
    expect(d.brands[0]).toEqual({ brand: "Honda", count: 2 })
  })
})

describe("buildDashboard — week & year", () => {
  it("week starts Monday; today is Monday so only one day elapsed", () => {
    const d = buildDashboard([unit("2026-11-30T08:00:00"), unit("2026-11-23T09:00:00"), unit("2026-11-24T09:00:00")], "week", NOW)
    expect(d.periodLabel).toBe("30 Nov – 6 Des 2026")
    expect(d.paceNow).toEqual([1])
    expect(d.pacePrev).toEqual([1, 1, 0, 0, 0, 0, 0])
    expect(d.carsIn).toEqual({ now: 1, prev: 1 })
  })
  it("year: 5-year series, monthly pace", () => {
    const d = buildDashboard([unit("2026-03-05T09:00:00"), unit("2022-06-01T09:00:00"), unit("2025-12-20T09:00:00")], "year", NOW)
    expect(d.series.map((s) => s.label)).toEqual(["2022", "2023", "2024", "2025", "2026"])
    expect(d.paceNow).toHaveLength(11)
    expect(d.paceNow[2]).toBe(1)
    expect(d.carsIn).toEqual({ now: 1, prev: 0 }) // Dec 2025 is after "to date"
  })
})

describe("shortDate", () => {
  it("formats in WIB", () => {
    expect(shortDate(new Date("2026-10-31T18:00:00Z"))).toBe("1 Nov 2026") // 01:00 WIB
  })
})

describe("picked month", () => {
  const units = [unit("2026-10-03T09:00:00"), unit("2026-10-20T09:00:00"), unit("2026-09-02T09:00:00"), unit("2026-11-05T09:00:00")]
  it("past month = full month vs full previous month", () => {
    const asOf = endOfMonth("2026-10", NOW)
    const d = buildDashboard(units, "month", asOf)
    expect(d.periodLabel).toBe("Oktober 2026")
    expect(d.carsIn).toEqual({ now: 2, prev: 1 })
    expect(d.paceNow).toHaveLength(31)
    expect(d.calendar.month).toBe(9)
  })
  it("future / bad month falls back to now", () => {
    expect(endOfMonth("2027-02", NOW)).toEqual(NOW)
    expect(endOfMonth("x", NOW)).toEqual(NOW)
  })
})

describe("revenue follows the exit date", () => {
  it("counts paid amounts of cars leaving in the period, up to today", () => {
    const d = buildDashboard([
      unit("2026-10-20T09:00:00", { paidAmount: 700_000, estimatedExit: at("2026-11-02T09:00:00") }), // entered Oct, leaves Nov → Nov revenue
      unit("2026-11-20T09:00:00", { paidAmount: 500_000, estimatedExit: at("2026-12-05T09:00:00") }), // leaves in Dec → not yet
      unit("2026-11-10T09:00:00", { paidAmount: 5_000_000 }), // paid more than the bill → capped at 1M
    ], "month", NOW)
    expect(d.revenue.now).toBe(1_700_000)
    expect(d.omset.now).toBe(2_000_000) // omset still by entry date (2 units in Nov)
    expect(d.outstanding.now).toBe(500_000) // 2M billed − 1.5M paid on Nov entries
    expect(d.series.at(-1)).toMatchObject({ omset: 2_000_000, paid: 1_500_000, revenue: 1_700_000 })
  })
})

describe("rupiahCompact", () => {
  it("cuts to one decimal without rounding up", async () => {
    const { rupiahCompact } = await import("@/lib/db/dashboard")
    expect(rupiahCompact(152_400_000)).toBe("Rp152,4jt")
    expect(rupiahCompact(96_551_000)).toBe("Rp96,5jt")
    expect(rupiahCompact(1_300_000)).toBe("Rp1,3jt")
    expect(rupiahCompact(5_000_000)).toBe("Rp5jt")
    expect(rupiahCompact(1_250_000_000)).toBe("Rp1,2M")
    expect(rupiahCompact(700_000)).toBe("Rp700k")
    expect(rupiahCompact(750_500)).toBe("Rp750,5k")
    expect(rupiahCompact(0)).toBe("Rp0")
  })
})
