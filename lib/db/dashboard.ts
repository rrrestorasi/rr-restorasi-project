import { prisma } from "@/lib/prisma"
import { PAYMENT_LABEL } from "@/lib/utils/payment"
import { computeOverallStatus } from "@/lib/utils/status"
import { carBrand } from "@/lib/utils/car-brand"
import type { Regional, PaymentStatus, TaskStatus } from "@prisma/client"

import type { Period } from "./dashboard-periods"
export { PERIODS, type Period } from "./dashboard-periods"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const PAY_LABEL = PAYMENT_LABEL

/* ---------- calendar math in WIB (UTC+7), independent of server timezone ---------- */

const WIB = 7 * 3600_000
const DAY = 86_400_000
type Ymd = { y: number; m: number; d: number } // m: 0-11
const wib = (t: Date): Ymd => {
  const x = new Date(t.getTime() + WIB)
  return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate() }
}
const dayNo = (p: Ymd) => Math.floor(Date.UTC(p.y, p.m, p.d) / DAY) // days since epoch (WIB date)
const fromDayNo = (n: number): Ymd => {
  const x = new Date(n * DAY)
  return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate() }
}
const weekday = (p: Ymd) => (new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay() + 6) % 7 // Mon=0
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
const wibMidnightUtc = (p: Ymd) => new Date(Date.UTC(p.y, p.m, p.d) - WIB)
/** "2026-10" → instant at the end of that month (WIB), capped at `now`. */
export function endOfMonth(v: string | undefined, now: Date) {
  const m = v?.match(/^(\d{4})-(\d{2})$/)
  if (!m) return now
  const end = new Date(wibMidnightUtc({ y: +m[1], m: +m[2], d: 1 }).getTime() - 1)
  return end < now ? end : now
}

/* ---------- input row & per-unit money ---------- */

export type DashUnit = {
  entryDate: Date
  estimatedExit: Date
  paidAmount: number
  paymentStatus: PaymentStatus
  unitBrand: string
  unitModel?: string
  tasks: { price: number | null; taskStatus: TaskStatus }[]
  adjustments: { type: "ADD" | "DEDUCT"; value: number }[]
}

export function unitTotal(u: Pick<DashUnit, "tasks" | "adjustments">) {
  const sub = u.tasks.reduce((s, t) => s + (t.price ?? 0), 0)
  const adj = u.adjustments.reduce((s, a) => (a.type === "ADD" ? s + a.value : s - a.value), 0)
  return Math.max(0, sub + adj)
}

// Omset/paid/orders follow the entry date; revenue follows the (estimated) exit date.
type Agg = { cars: number; omset: number; paid: number; orders: number; revenue: number }
const zero = (): Agg => ({ cars: 0, omset: 0, paid: 0, orders: 0, revenue: 0 })
const received = (u: DashUnit) => Math.min(u.paidAmount, unitTotal(u))
function add(a: Agg, u: DashUnit) {
  a.cars += 1
  a.omset += unitTotal(u)
  a.paid += received(u)
  a.orders += u.tasks.length
}

/* ---------- pure bucketing (unit-tested) ---------- */

export function buildDashboard(units: DashUnit[], period: Period, now: Date) {
  const today = wib(now)
  const todayNo = dayNo(today)
  const rows = units.map((u) => ({ u, p: wib(u.entryDate) }))

  let periodLabel: string, compareLabel: string, nowLabel: string, prevLabel: string, seriesTitle: string
  let series: { label: string; match: (p: Ymd) => boolean }[]
  let inNow: (p: Ymd) => boolean, inPrevToDate: (p: Ymd) => boolean
  let paceNowIdx: (p: Ymd) => number, pacePrevIdx: (p: Ymd) => number
  let paceNowLen: number, pacePrevLen: number, paceLabels: string[]

  if (period === "week") {
    const mon = todayNo - weekday(today)
    const elapsed = todayNo - mon // 0..6
    const a = fromDayNo(mon), b = fromDayNo(mon + 6)
    periodLabel = `${a.d}${a.m !== b.m ? " " + MONTHS[a.m] : ""} – ${b.d} ${MONTHS[b.m]} ${b.y}`
    compareLabel = "vs minggu lalu"; nowLabel = "Minggu ini"; prevLabel = "Minggu lalu"; seriesTitle = "Omset Harian"
    series = DAYS.map((label, i) => ({ label, match: (p) => dayNo(p) === mon + i }))
    inNow = (p) => dayNo(p) >= mon && dayNo(p) <= todayNo
    inPrevToDate = (p) => dayNo(p) >= mon - 7 && dayNo(p) <= mon - 7 + elapsed
    paceNowIdx = (p) => dayNo(p) - mon
    pacePrevIdx = (p) => dayNo(p) - (mon - 7)
    paceNowLen = elapsed + 1; pacePrevLen = 7; paceLabels = DAYS
  } else if (period === "month") {
    const py = today.m === 0 ? today.y - 1 : today.y, pm = (today.m + 11) % 12
    periodLabel = `${MONTHS_LONG[today.m]} ${today.y}`
    compareLabel = "vs bulan lalu"; nowLabel = MONTHS_LONG[today.m]; prevLabel = MONTHS_LONG[pm]; seriesTitle = "Omset Bulanan"
    series = Array.from({ length: 12 }, (_, k) => {
      const back = 11 - k
      const y = today.y - (today.m - back < 0 ? 1 : 0), m = (today.m - back + 12) % 12
      return { label: MONTHS[m], match: (p: Ymd) => p.y === y && p.m === m }
    })
    inNow = (p) => p.y === today.y && p.m === today.m && p.d <= today.d
    inPrevToDate = (p) => p.y === py && p.m === pm && p.d <= today.d
    paceNowIdx = (p) => (p.y === today.y && p.m === today.m ? p.d - 1 : -1)
    pacePrevIdx = (p) => (p.y === py && p.m === pm ? p.d - 1 : -1)
    paceNowLen = today.d; pacePrevLen = daysIn(py, pm)
    paceLabels = Array.from({ length: Math.max(paceNowLen, pacePrevLen) }, (_, i) => `${i + 1}`)
  } else {
    periodLabel = `Tahun ${today.y}`
    compareLabel = "vs tahun lalu"; nowLabel = "Tahun ini"; prevLabel = "Tahun lalu"; seriesTitle = "Omset Tahunan"
    series = Array.from({ length: 5 }, (_, k) => {
      const y = today.y - 4 + k
      return { label: `${y}`, match: (p: Ymd) => p.y === y }
    })
    const before = (p: Ymd) => p.m < today.m || (p.m === today.m && p.d <= today.d)
    inNow = (p) => p.y === today.y && before(p)
    inPrevToDate = (p) => p.y === today.y - 1 && before(p)
    paceNowIdx = (p) => (p.y === today.y ? p.m : -1)
    pacePrevIdx = (p) => (p.y === today.y - 1 ? p.m : -1)
    paceNowLen = today.m + 1; pacePrevLen = 12; paceLabels = MONTHS
  }

  const cur = zero(), prev = zero()
  const buckets = series.map(() => zero())
  const paceNow = Array(paceNowLen).fill(0), pacePrev = Array(pacePrevLen).fill(0)
  const pay: Record<PaymentStatus, number> = { PAID: 0, PARTIAL: 0, UNPAID: 0 }
  const brandCount = new Map<string, { name: string; count: number }>()

  for (const { u, p } of rows) {
    // revenue: cars that (are estimated to) leave in the period, up to today
    const x = wib(u.estimatedExit)
    if (dayNo(x) <= todayNo) {
      series.forEach((s, i) => { if (s.match(x)) buckets[i].revenue += received(u) })
      if (inNow(x)) cur.revenue += received(u)
      if (inPrevToDate(x)) prev.revenue += received(u)
    }
    if (dayNo(p) > todayNo) continue // future-dated entries don't count yet
    series.forEach((s, i) => s.match(p) && add(buckets[i], u))
    if (inNow(p)) {
      add(cur, u)
      pay[u.paymentStatus]++
      const name = carBrand(u.unitBrand, u.unitModel)
      const key = name.toLowerCase()
      const b = brandCount.get(key) ?? { name, count: 0 }
      b.count++
      brandCount.set(key, b)
    }
    if (inPrevToDate(p)) add(prev, u)
    const ni = paceNowIdx(p), pi = pacePrevIdx(p)
    if (ni >= 0 && ni < paceNowLen) paceNow[ni]++
    if (pi >= 0 && pi < pacePrevLen) pacePrev[pi]++
  }

  const other = brandCount.get("lainnya")?.count ?? 0
  brandCount.delete("lainnya")
  const ranked = [...brandCount.values()].sort((a, b) => b.count - a.count)
  const brands = ranked.slice(0, 5).map((b) => ({ brand: b.name, count: b.count }))
  const rest = other + ranked.slice(5).reduce((s, b) => s + b.count, 0)
  if (rest) brands.push({ brand: "Lainnya", count: rest })

  // busy calendar: always the current month, to date
  const calCounts = Array(daysIn(today.y, today.m)).fill(0)
  for (const { p } of rows) if (p.y === today.y && p.m === today.m && p.d <= today.d) calCounts[p.d - 1]++

  return {
    periodLabel, compareLabel, nowLabel, prevLabel, seriesTitle,
    series: series.map((s, i) => ({ label: s.label, omset: buckets[i].omset, paid: buckets[i].paid, revenue: buckets[i].revenue })),
    paceNow, pacePrev, paceLabels,
    carsIn: { now: cur.cars, prev: prev.cars },
    omset: { now: cur.omset, prev: prev.omset },
    revenue: { now: cur.revenue, prev: prev.revenue },
    outstanding: { now: cur.omset - cur.paid, prev: prev.omset - prev.paid },
    ordersKpi: { now: cur.orders, prev: prev.orders },
    orderSpark: buckets.map((b) => b.orders),
    paymentStatus: (["PAID", "PARTIAL", "UNPAID"] as const).map((k) => ({ label: PAY_LABEL[k], value: pay[k] })),
    brands,
    calendar: { year: today.y, month: today.m, counts: calCounts },
  }
}

/* ---------- date for "Order terbaru" ---------- */

/** Compact rupiah, cut (not rounded) to 1 decimal: 152.400.000 → "Rp152,4jt", 96.551.000 → "Rp96,5jt", 700.000 → "Rp700k". */
export function rupiahCompact(n: number) {
  // Divide by a tenth of the unit first so the cut works on whole numbers (no float drift).
  const fmt = (unit: number, suffix: string) => `Rp${(Math.floor(n / (unit / 10)) / 10).toLocaleString("id-ID", { maximumFractionDigits: 1 })}${suffix}`
  if (n >= 1_000_000_000) return fmt(1_000_000_000, "M")
  if (n >= 1_000_000) return fmt(1_000_000, "jt")
  if (n >= 1_000) return fmt(1_000, "k")
  return "Rp" + n.toLocaleString("id-ID")
}

export function shortDate(d: Date) {
  const p = wib(d)
  return `${p.d} ${MONTHS[p.m]} ${p.y}`
}

/* ---------- query ---------- */

export async function getDashboardData(period: Period, regional?: Regional, asOf = new Date()) {
  const now = asOf
  const t = wib(now)
  // earliest date any section needs: 5y series (year) / 12m series (month) / last week (week)
  const from =
    period === "year" ? { y: t.y - 4, m: 0, d: 1 }
    : period === "month" ? { y: t.m >= 11 ? t.y : t.y - 1, m: (t.m + 1) % 12, d: 1 }
    : fromDayNo(dayNo(t) - weekday(t) - 7)
  // the busy calendar also needs this month
  const calFrom = { y: t.y, m: t.m, d: 1 }
  const start = dayNo(from) < dayNo(calFrom) ? from : calFrom
  const where = { ...(regional ? { regional } : {}) }

  // ponytail: loads every unit in range into memory (≈ hundreds/yr today); switch to SQL GROUP BY if it reaches tens of thousands
  const [units, recent, unsettled] = await Promise.all([
    prisma.workshopUnit.findMany({
      // entered in range, or (for revenue) leaving in range after entering earlier
      where: { ...where, OR: [{ entryDate: { gte: wibMidnightUtc(start) } }, { estimatedExit: { gte: wibMidnightUtc(start) } }] },
      select: {
        entryDate: true, estimatedExit: true, paidAmount: true, paymentStatus: true, unitBrand: true, unitModel: true,
        tasks: { select: { price: true, taskStatus: true } },
        adjustments: { select: { type: true, value: true } },
      },
    }),
    prisma.workshopUnit.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true, ownerName: true, unitBrand: true, unitModel: true, plateNumber: true,
        paymentStatus: true, createdAt: true,
        tasks: { select: { price: true, taskStatus: true } },
        adjustments: { select: { type: true, value: true } },
      },
    }),
    // work finished but not fully paid: all time, not tied to the period
    prisma.workshopUnit.findMany({
      where: {
        ...where,
        paymentStatus: { not: "PAID" },
        tasks: { some: {}, none: { taskStatus: "PENDING" } },
      },
      orderBy: { estimatedExit: "asc" },
      select: {
        id: true, ownerName: true, unitBrand: true, unitModel: true, plateNumber: true, estimatedExit: true,
        paidAmount: true, paymentStatus: true,
        tasks: { select: { price: true, taskStatus: true } },
        adjustments: { select: { type: true, value: true } },
      },
    }),
  ])
  const owed = unsettled
    .map((u) => ({
      id: u.id,
      owner: u.ownerName,
      car: `${u.unitBrand} ${u.unitModel}`,
      plate: u.plateNumber,
      exit: shortDate(u.estimatedExit),
      paid: PAY_LABEL[u.paymentStatus],
      remaining: Math.max(0, unitTotal(u) - u.paidAmount),
    }))
    .filter((o) => o.remaining > 0)

  return {
    ...buildDashboard(units, period, now),
    unsettled: { count: owed.length, remaining: owed.reduce((s, o) => s + o.remaining, 0), oldest: owed.slice(0, 5) },
    recentOrders: recent.map((u) => ({
      id: u.id,
      owner: u.ownerName,
      car: `${u.unitBrand} ${u.unitModel}`,
      plate: u.plateNumber,
      status: computeOverallStatus(u.tasks) === "COMPLETED" ? "Selesai" : "Proses",
      amount: unitTotal(u),
      paid: PAY_LABEL[u.paymentStatus],
      date: shortDate(u.createdAt),
    })),
  }
}
