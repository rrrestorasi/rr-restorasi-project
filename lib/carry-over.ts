import { startOfDay, isBefore } from "date-fns"
import { toZonedTime } from "date-fns-tz"
import { computeOverallStatus } from "@/lib/utils/status"
import { TaskStatus } from "@prisma/client"

const TIMEZONE = "Asia/Jakarta"

/**
 * Returns today's date at midnight in Jakarta timezone.
 */
export function getTodayJakarta(): Date {
  return startOfDay(toZonedTime(new Date(), TIMEZONE))
}

/**
 * Applies carry-over filter logic for the public portal and TV display.
 * Shows a unit if:
 * 1. estimatedExit >= TODAY (Jakarta timezone) — active/upcoming units, OR
 * 2. estimatedExit < TODAY AND overall_status == PENDING — overdue carry-overs
 *
 * Units are pre-sorted by estimatedExit ASC from the DB query, so carry-overs
 * (past dates) appear first, followed by today's and future units — giving
 * users a clear view of the full queue ordered by exit priority.
 */
export function applyCarryOverFilter<
  T extends { estimatedExit: Date; tasks: { taskStatus: TaskStatus }[] }
>(units: T[]): T[] {
  const today = getTodayJakarta()

  return units.filter((unit) => {
    const exitDate = startOfDay(toZonedTime(unit.estimatedExit, TIMEZONE))
    const isPast = isBefore(exitDate, today)

    if (!isPast) return true // estimatedExit >= today: always show
    return computeOverallStatus(unit.tasks) === "PENDING" // past but still pending
  })
}
