import { prisma } from "@/lib/prisma"
import { computeOverallStatus } from "@/lib/utils/status"
import type { Regional, PaymentStatus, TaskStatus } from "@prisma/client"

import type { Period } from "./dashboard-periods"
export { PERIODS, type Period } from "./dashboard-periods"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const PAY_LABEL: Record<PaymentStatus, string> = { PAID: "Lunas", PARTIAL: "Sebagian", UNPAID: "Belum bayar" }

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
const shortYmd = (p: Ymd) => `${p.d} ${MONTHS[p.m]}`

/** "2026-10-05" → day number (WIB calendar), or null if malformed. */
export function parseDay(v?: string) {
  const m = v?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const n = dayNo({ y: +m[1], m: +m[2] - 1, d: +m[3] })
  return Number.isNaN(n) ? null : n
}
/** "2026-10" → instant at the end of that month (WIB), capped at `now`. */
export function endOfMonth(v: string | undefined, now: Date) {
  const m = v?.match(/^(\d{4})-(\d{2})$/)
  if (!m) return now
  const end = new Date(wibMidnightUtc({ y: +m[1], m: +m[2], d: 1 }).getTime() - 1)
  return end < now ? end : now
}
export type DayRange = { from: number; to: number } // inclusive WIB day numbers
const MAX_RANGE_DAYS = 3 * 366

/* ---------- input row & per-unit money ---------- */

export type DashUnit = {
  entryDate: Date
  paidAmount: number
  paymentStatus: PaymentStatus
  unitBrand: string
  tasks: { price: number | null; taskStatus: TaskStatus }[]
  adjustments: { type: "ADD" | "DEDUCT"; value: number }[]
}

export function unitTotal(u: Pick<DashUnit, "tasks" | "adjustments">) {
  const sub = u.tasks.reduce((s, t) => s + (t.price ?? 0), 0)
  const adj = u.adjustments.reduce((s, a) => (a.type === "ADD" ? s + a.value : s - a.value), 0)
  return Math.max(0, sub + adj)
}

type Agg = { cars: number; omset: number; revenue: number; orders: number }
const zero = (): Agg => ({ cars: 0, omset: 0, revenue: 0, orders: 0 })
function add(a: Agg, u: DashUnit) {
  const total = unitTotal(u)
  a.cars += 1
  a.omset += total
  a.revenue += Math.min(u.paidAmount, total)
  a.orders += u.tasks.length
}

/* ---------- pure bucketing (unit-tested) ---------- */

export function buildDashboard(units: DashUnit[], period: Period, now: Date, range?: DayRange) {
  if (period === "range" && range) now = new Date(Math.min(now.getTime(), wibMidnightUtc(fromDayNo(range.to)).getTime() + DAY - 1))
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
  } else if (period === "range" && range) {
    const from = Math.max(Math.min(range.from, todayNo), todayNo - MAX_RANGE_DAYS)
    const len = todayNo - from + 1
    const pFrom = from - len
    const a = fromDayNo(from)
    periodLabel = `${shortYmd(a)}${a.y !== today.y ? " " + a.y : ""} – ${shortYmd(today)} ${today.y}`
    compareLabel = "vs periode lalu"; nowLabel = "Rentang ini"; prevLabel = "Sebelumnya"
    const inRange = (p: Ymd) => dayNo(p) >= from && dayNo(p) <= todayNo
    if (len <= 31) {
      seriesTitle = "Omset Harian"
      series = Array.from({ length: len }, (_, i) => ({ label: `${fromDayNo(from + i).d}`, match: (p: Ymd) => dayNo(p) === from + i }))
    } else if (len <= 183) {
      seriesTitle = "Omset Mingguan"
      series = Array.from({ length: Math.ceil(len / 7) }, (_, i) => ({
        label: shortYmd(fromDayNo(from + i * 7)),
        match: (p: Ymd) => inRange(p) && Math.floor((dayNo(p) - from) / 7) === i,
      }))
    } else {
      seriesTitle = "Omset Bulanan"
      series = []
      for (let y = a.y, m = a.m; y < today.y || (y === today.y && m <= today.m); m === 11 ? (y++, m = 0) : m++) {
        const yy = y, mm = m
        series.push({ label: `${MONTHS[mm]}${a.y !== today.y ? " " + String(yy).slice(2) : ""}`, match: (p) => inRange(p) && p.y === yy && p.m === mm })
      }
    }
    inNow = inRange
    inPrevToDate = (p) => dayNo(p) >= pFrom && dayNo(p) < from
    paceNowIdx = (p) => (inRange(p) ? dayNo(p) - from : -1)
    pacePrevIdx = (p) => (dayNo(p) >= pFrom && dayNo(p) < from ? dayNo(p) - pFrom : -1)
    paceNowLen = len; pacePrevLen = len
    paceLabels = Array.from({ length: len }, (_, i) => shortYmd(fromDayNo(from + i)))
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
    if (dayNo(p) > todayNo) continue // future-dated entries don't count yet
    series.forEach((s, i) => s.match(p) && add(buckets[i], u))
    if (inNow(p)) {
      add(cur, u)
      pay[u.paymentStatus]++
      const name = u.unitBrand.trim().replace(/\s+/g, " ")
      const key = name.toLowerCase()
      const b = brandCount.get(key) ?? { name: name.replace(/\b\w/g, (c) => c.toUpperCase()), count: 0 }
      b.count++
      brandCount.set(key, b)
    }
    if (inPrevToDate(p)) add(prev, u)
    const ni = paceNowIdx(p), pi = pacePrevIdx(p)
    if (ni >= 0 && ni < paceNowLen) paceNow[ni]++
    if (pi >= 0 && pi < pacePrevLen) pacePrev[pi]++
  }

  const ranked = [...brandCount.values()].sort((a, b) => b.count - a.count)
  const brands = ranked.slice(0, 5).map((b) => ({ brand: b.name, count: b.count }))
  const rest = ranked.slice(5).reduce((s, b) => s + b.count, 0)
  if (rest) brands.push({ brand: "Lainnya", count: rest })

  // busy calendar: always the current month, to date
  const calCounts = Array(daysIn(today.y, today.m)).fill(0)
  for (const { p } of rows) if (p.y === today.y && p.m === today.m && p.d <= today.d) calCounts[p.d - 1]++

  return {
    periodLabel, compareLabel, nowLabel, prevLabel, seriesTitle,
    series: series.map((s, i) => ({ label: s.label, omset: buckets[i].omset, revenue: buckets[i].revenue })),
    paceNow, pacePrev, paceLabels,
    carsIn: { now: cur.cars, prev: prev.cars },
    omset: { now: cur.omset, prev: prev.omset },
    revenue: { now: cur.revenue, prev: prev.revenue },
    outstanding: { now: cur.omset - cur.revenue, prev: prev.omset - prev.revenue },
    ordersKpi: { now: cur.orders, prev: prev.orders },
    orderSpark: buckets.map((b) => b.orders),
    paymentStatus: (["PAID", "PARTIAL", "UNPAID"] as const).map((k) => ({ label: PAY_LABEL[k], value: pay[k] })),
    brands,
    calendar: { year: today.y, month: today.m, counts: calCounts },
  }
}

/* ---------- date for "Order terbaru" ---------- */

export function shortDate(d: Date) {
  const p = wib(d)
  return `${p.d} ${MONTHS[p.m]} ${p.y}`
}

/* ---------- query ---------- */

export async function getDashboardData(period: Period, regional?: Regional, opts: { asOf?: Date; range?: DayRange } = {}) {
  const now = opts.asOf ?? new Date()
  const range = opts.range
  const t = range ? fromDayNo(Math.min(range.to, dayNo(wib(now)))) : wib(now)
  // earliest date any section needs: 5y series (year) / 12m series (month) / last week (week)
  const from =
    period === "range" && range ? fromDayNo(Math.max(range.from, dayNo(t) - MAX_RANGE_DAYS) * 2 - dayNo(t) - 1)
    : period === "year" ? { y: t.y - 4, m: 0, d: 1 }
    : period === "month" ? { y: t.m >= 11 ? t.y : t.y - 1, m: (t.m + 1) % 12, d: 1 }
    : fromDayNo(dayNo(t) - weekday(t) - 7)
  // the busy calendar also needs this month
  const calFrom = { y: t.y, m: t.m, d: 1 }
  const start = dayNo(from) < dayNo(calFrom) ? from : calFrom
  const where = { ...(regional ? { regional } : {}) }

  // ponytail: loads every unit in range into memory (≈ hundreds/yr today); switch to SQL GROUP BY if it reaches tens of thousands
  const [units, recent] = await Promise.all([
    prisma.workshopUnit.findMany({
      where: { ...where, entryDate: { gte: wibMidnightUtc(start) } },
      select: {
        entryDate: true, paidAmount: true, paymentStatus: true, unitBrand: true,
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
  ])

  return {
    ...buildDashboard(units, period, now, range),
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
