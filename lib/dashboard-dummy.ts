// ponytail: DUMMY data for the dashboard UI preview on staging.
// Replace with real queries (lib/db/analytics.ts) once the design is approved.

export type Period = "week" | "month" | "year"
export const PERIODS: { value: Period; label: string }[] = [
  { value: "week", label: "Mingguan" },
  { value: "month", label: "Bulanan" },
  { value: "year", label: "Tahunan" },
]

const JT = 1_000_000
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)

type Raw = {
  periodLabel: string
  compareLabel: string
  nowLabel: string
  prevLabel: string
  seriesTitle: string
  seriesSubtitle: string
  paceSubtitle: string
  series: { label: string; omset: number; revenue: number }[]
  paceNow: number[]
  pacePrev: number[]
  paceLabels: string[]
  prev: { omset: number; revenue: number; orders: number }
  orders: number
  orderSpark: number[]
  paymentStatus: { label: string; value: number }[]
  brands: { brand: string; count: number }[]
}

const DATA: Record<Period, Raw> = {
  week: {
    periodLabel: "24 – 30 Nov 2026",
    compareLabel: "vs minggu lalu",
    nowLabel: "Minggu ini",
    prevLabel: "Minggu lalu",
    seriesTitle: "Omset harian",
    seriesSubtitle: "7 hari terakhir",
    paceSubtitle: "Kumulatif per hari, minggu ini vs minggu lalu",
    series: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((label, i) => ({
      label,
      omset: [8, 12, 9, 14, 11, 13, 7][i] * JT,
      revenue: [7, 10, 8, 10, 9, 9, 5][i] * JT,
    })),
    paceNow: [1, 2, 1, 2, 1, 1, 1],
    pacePrev: [1, 1, 2, 1, 1, 1, 1],
    paceLabels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    prev: { omset: 68 * JT, revenue: 61 * JT, orders: 25 },
    orders: 29,
    orderSpark: [3, 5, 4, 6, 4, 5, 2],
    paymentStatus: [
      { label: "Lunas", value: 6 },
      { label: "Sebagian", value: 2 },
      { label: "Belum bayar", value: 1 },
    ],
    brands: [
      { brand: "Toyota", count: 3 },
      { brand: "Mercedes-Benz", count: 2 },
      { brand: "Honda", count: 2 },
      { brand: "BMW", count: 1 },
      { brand: "Lainnya", count: 1 },
    ],
  },
  month: {
    periodLabel: "November 2026",
    compareLabel: "vs bulan lalu",
    nowLabel: "Bulan ini",
    prevLabel: "Bulan lalu",
    seriesTitle: "Omset bulanan",
    seriesSubtitle: "12 bulan terakhir",
    paceSubtitle: "Kumulatif per hari, bulan ini vs bulan lalu",
    series: ["Des", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov"].map((label, i) => ({
      label,
      omset: [182, 205, 198, 240, 226, 261, 248, 279, 270, 295, 288, 312][i] * JT,
      revenue: [176, 199, 190, 228, 219, 245, 236, 260, 251, 268, 262, 248][i] * JT,
    })),
    paceNow: [1, 2, 0, 1, 2, 1, 1, 2, 1, 3, 1, 2, 0, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 0, 1],
    pacePrev: [1, 1, 0, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 1, 0],
    paceLabels: Array.from({ length: 31 }, (_, i) => `${i + 1}`),
    prev: { omset: 288 * JT, revenue: 262 * JT, orders: 109 },
    orders: 124,
    orderSpark: [92, 98, 95, 104, 101, 110, 106, 114, 111, 118, 109, 124],
    paymentStatus: [
      { label: "Lunas", value: 27 },
      { label: "Sebagian", value: 7 },
      { label: "Belum bayar", value: 4 },
    ],
    brands: [
      { brand: "Toyota", count: 12 },
      { brand: "Mercedes-Benz", count: 7 },
      { brand: "Honda", count: 6 },
      { brand: "BMW", count: 5 },
      { brand: "Mitsubishi", count: 4 },
      { brand: "Lainnya", count: 4 },
    ],
  },
  year: {
    periodLabel: "Tahun 2026",
    compareLabel: "vs tahun lalu",
    nowLabel: "Tahun ini",
    prevLabel: "Tahun lalu",
    seriesTitle: "Omset tahunan",
    seriesSubtitle: "5 tahun terakhir",
    paceSubtitle: "Kumulatif per bulan, tahun ini vs tahun lalu",
    series: ["2022", "2023", "2024", "2025", "2026"].map((label, i) => ({
      label,
      omset: [1_920, 2_410, 2_780, 3_050, 3_004][i] * JT,
      revenue: [1_880, 2_350, 2_720, 2_930, 2_754][i] * JT,
    })),
    paceNow: [30, 28, 35, 33, 36, 34, 37, 39, 35, 40, 38],
    pacePrev: [27, 25, 31, 30, 33, 31, 34, 33, 32, 36, 31, 34],
    paceLabels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
    prev: { omset: 3_050 * JT, revenue: 2_930 * JT, orders: 1_180 },
    orders: 1_290,
    orderSpark: [1_020, 1_105, 1_180, 1_290],
    paymentStatus: [
      { label: "Lunas", value: 341 },
      { label: "Sebagian", value: 46 },
      { label: "Belum bayar", value: 18 },
    ],
    brands: [
      { brand: "Toyota", count: 118 },
      { brand: "Mercedes-Benz", count: 74 },
      { brand: "Honda", count: 61 },
      { brand: "BMW", count: 52 },
      { brand: "Mitsubishi", count: 39 },
      { brand: "Lainnya", count: 61 },
    ],
  },
}

const RECENT = [
  { owner: "Arifin", car: "Chevrolet Blazer", plate: "AD 1603 UR", status: "Selesai", amount: 45_500_000, paid: "Lunas", ago: "2 jam lalu" },
  { owner: "Budi Santoso", car: "Toyota Land Cruiser", plate: "B 1234 ABC", status: "Proses", amount: 28_000_000, paid: "Sebagian", ago: "5 jam lalu" },
  { owner: "Made Wirawan", car: "Mercedes-Benz W123", plate: "DK 1022 AB", status: "Proses", amount: 62_750_000, paid: "Belum bayar", ago: "Kemarin" },
  { owner: "Siska Wijaya", car: "BMW E30", plate: "L 88 SW", status: "Selesai", amount: 18_400_000, paid: "Lunas", ago: "Kemarin" },
  { owner: "Hendra Gunawan", car: "Honda Civic Wonder", plate: "B 2709 HG", status: "Selesai", amount: 12_900_000, paid: "Lunas", ago: "2 hari lalu" },
]

export function getDashboardDummy(period: Period) {
  const r = DATA[period]
  const cur = r.series.at(-1)!
  const omset = period === "year" ? cur.omset : period === "month" ? cur.omset : sum(r.series.map((s) => s.omset))
  const revenue = period === "week" ? sum(r.series.map((s) => s.revenue)) : cur.revenue
  return {
    ...r,
    carsIn: { now: sum(r.paceNow), prev: sum(r.pacePrev) },
    omset: { now: omset, prev: r.prev.omset },
    revenue: { now: revenue, prev: r.prev.revenue },
    outstanding: { now: omset - revenue, prev: r.prev.omset - r.prev.revenue },
    ordersKpi: { now: r.orders, prev: r.prev.orders },
    recentOrders: RECENT,
    calendar: { year: 2026, month: 10, counts: DATA.month.paceNow },
  }
}
