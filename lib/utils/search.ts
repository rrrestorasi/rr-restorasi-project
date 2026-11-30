/** Lowercased words of a free-text query (max 8). */
export function searchWords(q: string | undefined): string[] {
  if (!q) return []
  return q.trim().toLowerCase().split(/\s+/).filter((w) => /[a-z\d]/.test(w)).slice(0, 8)
}

/** "b1234abc" → ["b", "1234", "abc"]; a plain word stays one piece. */
export function plateParts(word: string): string[] {
  return word.match(/[a-z]+|\d+/g) ?? []
}

const contains = (field: string, v: string) => ({ [field]: { contains: v, mode: "insensitive" as const } })

/**
 * Prisma `where`: every word must match. A word matches when any field contains it,
 * or — for a mixed letters+digits word like a plate typed without spaces —
 * when the plate field contains all of its pieces ("b1234" finds "B 1234 ABC").
 */
export function tokenWhere(q: string | undefined, fields: string[], plateField?: string) {
  const words = searchWords(q)
  if (!words.length) return {}
  return {
    AND: words.map((w) => {
      const parts = plateParts(w)
      const anyField = fields.map((f) => contains(f, w))
      const plate = plateField && parts.length > 1 ? [{ AND: parts.map((p) => contains(plateField, p)) }] : []
      return { OR: [...anyField, ...plate] }
    }),
  }
}
