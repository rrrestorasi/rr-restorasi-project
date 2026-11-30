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
