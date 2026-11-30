// ponytail: DUMMY data for the dashboard UI preview on staging.
// Replace with real queries (lib/db/analytics.ts) once the design is approved.

const MONTHS = ["Des", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov"]
const OMSET = [182, 205, 198, 240, 226, 261, 248, 279, 270, 295, 288, 312] // juta rupiah
const PAID = [176, 199, 190, 228, 219, 245, 236, 260, 251, 268, 262, 248]

export const dashboardDummy = {
  periodLabel: "November 2026",

  carsIn: { thisMonth: 38, lastMonth: 31 },
  omset: { thisMonth: 312_000_000, lastMonth: 288_000_000 },
  revenue: { thisMonth: 248_000_000, lastMonth: 262_000_000 },
  outstanding: { thisMonth: 64_000_000, lastMonth: 26_000_000 },
  orders: { thisMonth: 124, lastMonth: 109 },

  monthly: MONTHS.map((m, i) => ({
    month: m,
    omset: OMSET[i] * 1_000_000,
    revenue: PAID[i] * 1_000_000,
  })),

  // cars entering per day (sums: 38 this month, 31 last month)
  carsInDaily: {
    thisMonth: [1, 2, 0, 1, 2, 1, 1, 2, 1, 3, 1, 2, 0, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 0, 1],
    lastMonth: [1, 1, 0, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 1, 0],
  },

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

  recentOrders: [
    { owner: "Arifin", car: "Chevrolet Blazer", plate: "AD 1603 UR", status: "Selesai", amount: 45_500_000, paid: "Lunas", ago: "2 jam lalu" },
    { owner: "Budi Santoso", car: "Toyota Land Cruiser", plate: "B 1234 ABC", status: "Proses", amount: 28_000_000, paid: "Sebagian", ago: "5 jam lalu" },
    { owner: "Made Wirawan", car: "Mercedes-Benz W123", plate: "DK 1022 AB", status: "Proses", amount: 62_750_000, paid: "Belum bayar", ago: "Kemarin" },
    { owner: "Siska Wijaya", car: "BMW E30", plate: "L 88 SW", status: "Selesai", amount: 18_400_000, paid: "Lunas", ago: "Kemarin" },
    { owner: "Hendra Gunawan", car: "Honda Civic Wonder", plate: "B 2709 HG", status: "Selesai", amount: 12_900_000, paid: "Lunas", ago: "2 hari lalu" },
  ],
}

export type DashboardData = typeof dashboardDummy
