// Client-safe (no prisma import): used by the period picker.
export type Period = "week" | "month" | "year"
export const PERIODS: { value: Period; label: string }[] = [
  { value: "week", label: "Mingguan" },
  { value: "month", label: "Bulanan" },
  { value: "year", label: "Tahunan" },
]
