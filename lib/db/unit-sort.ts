// Client-safe (no prisma): sort options for the units list.
export const UNIT_SORTS = [
  { value: "recent", label: "Terbaru ditambahkan" },
  { value: "entry_desc", label: "Tgl. masuk: terbaru" },
  { value: "entry_asc", label: "Tgl. masuk: terlama" },
  { value: "exit_asc", label: "Est. keluar: terdekat" },
  { value: "exit_desc", label: "Est. keluar: terjauh" },
] as const
export type UnitSort = (typeof UNIT_SORTS)[number]["value"]
export const parseUnitSort = (v?: string): UnitSort => UNIT_SORTS.find((s) => s.value === v)?.value ?? "recent"

const WIB = 7 * 3600_000
/** "2026-11" → [start, end) instants of that month in WIB, or null if malformed. */
export function monthRange(v?: string): [Date, Date] | null {
  const m = v?.match(/^(\d{4})-(0[1-9]|1[0-2])$/)
  if (!m) return null
  const y = +m[1], mo = +m[2] - 1
  return [new Date(Date.UTC(y, mo, 1) - WIB), new Date(Date.UTC(y, mo + 1, 1) - WIB)]
}

/** Which date the month filter applies to. */
export const MONTH_FIELDS = [
  { value: "entry", label: "Tgl. masuk", short: "Masuk", column: "entryDate" },
  { value: "exit", label: "Est. keluar", short: "Keluar", column: "estimatedExit" },
  { value: "created", label: "Ditambahkan", short: "Ditambahkan", column: "createdAt" },
] as const
export type MonthField = (typeof MONTH_FIELDS)[number]["value"]
export const parseMonthField = (v?: string): MonthField => MONTH_FIELDS.find((f) => f.value === v)?.value ?? "entry"
export const monthColumn = (f: MonthField) => MONTH_FIELDS.find((x) => x.value === f)!.column

/** Payment filter (`?bayar=`). "unsettled" = not fully paid (Belum Bayar + Bayar Sebagian). */
export const PAY_FILTERS = [
  { value: "", label: "Semua pembayaran" },
  { value: "unsettled", label: "Belum lunas" },
  { value: "unpaid", label: "Belum Bayar" },
  { value: "partial", label: "Bayar Sebagian" },
  { value: "paid", label: "Lunas" },
] as const
export type PayFilter = (typeof PAY_FILTERS)[number]["value"]
export const parsePayFilter = (v?: string): PayFilter => PAY_FILTERS.find((f) => f.value === v)?.value ?? ""
/** Prisma `where` fragment for a payment filter. */
export function payWhere(f: PayFilter) {
  if (f === "unsettled") return { paymentStatus: { not: "PAID" as const } }
  if (f === "unpaid") return { paymentStatus: "UNPAID" as const }
  if (f === "partial") return { paymentStatus: "PARTIAL" as const }
  if (f === "paid") return { paymentStatus: "PAID" as const }
  return {}
}
