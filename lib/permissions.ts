import type { Regional } from "@prisma/client"
import type { Session } from "next-auth"

/**
 * Returns regional filter for DB queries.
 * Super Admin → undefined (no filter, sees all).
 * Regional Admin → their regional (enforced filter).
 */
export function scopedRegional(session: Session): Regional | undefined {
  if (session.user.role === "SUPER_ADMIN") return undefined
  return session.user.regional ?? undefined
}

/**
 * Checks if the session user can access a unit of a given regional.
 */
export function canAccessUnit(session: Session, unitRegional: Regional): boolean {
  if (session.user.role === "SUPER_ADMIN") return true
  return session.user.regional === unitRegional
}
