/**
 * Escapes a value for safe CSV output.
 * Prevents formula injection by prefixing dangerous leading characters with a space.
 * Dangerous chars: = + - @ | (Excel/Sheets treat these as formula starters)
 */
export function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ""
  const str = String(value)
  const safe = /^[=+\-@|]/.test(str) ? ` ${str}` : str
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n")) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}
