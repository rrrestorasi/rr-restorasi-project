import { describe, it, expect } from "vitest"
import { buildDashboard, unitTotal, timeAgo, type DashUnit } from "@/lib/db/dashboard"

// "now" = Mon 30 Nov 2026, 10:00 WIB (03:00 UTC)
const NOW = new Date("2026-11-30T03:00:00Z")

// entry at local WIB date/time
const at = (iso: string) => new Date(new Date(iso + "+07:00").getTime())
const unit = (iso: string, o: Partial<DashUnit> = {}): DashUnit => ({
  entryDate: at(iso),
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
      { label: "Sebagian", value: 1 },
      { label: "Belum bayar", value: 1 },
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

describe("timeAgo", () => {
  it("formats relative times", () => {
    expect(timeAgo(new Date(NOW.getTime() - 5 * 60_000), NOW)).toBe("5 menit lalu")
    expect(timeAgo(new Date(NOW.getTime() - 3 * 3600_000), NOW)).toBe("3 jam lalu")
    expect(timeAgo(at("2026-11-29T09:00:00"), NOW)).toBe("Kemarin")
    expect(timeAgo(at("2026-11-26T09:00:00"), NOW)).toBe("4 hari lalu")
    expect(timeAgo(at("2026-10-01T09:00:00"), NOW)).toBe("1 Okt 2026")
  })
})
