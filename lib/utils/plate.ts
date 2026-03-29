/**
 * Masks an Indonesian plate number for public display.
 * Shows the region prefix and suffix fully, masks the middle digits.
 *
 * Examples:
 *   "B 1234 XY"  → "B 12•• XY"
 *   "L 5678 ABC" → "L 56•• ABC"
 *   "DK 123 AB"  → "DK 1•• AB"
 *   "B 12 XY"    → "B 1• XY"
 */
export function maskPlateNumber(plate: string): string {
  const parts = plate.trim().split(/\s+/)

  if (parts.length === 3) {
    const [prefix, numbers, suffix] = parts
    const showCount = Math.ceil(numbers.length / 2)
    const masked = numbers.slice(0, showCount) + "•".repeat(numbers.length - showCount)
    return `${prefix} ${masked} ${suffix}`
  }

  // Fallback for unusual formats
  if (plate.length <= 3) return "•".repeat(plate.length)
  const showStart = Math.ceil(plate.length / 3)
  return plate.slice(0, showStart) + "•".repeat(plate.length - showStart)
}
