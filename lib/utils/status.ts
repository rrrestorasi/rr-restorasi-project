import { TaskStatus } from "@prisma/client"

/**
 * Computes the overall status of a WorkshopUnit based on its tasks.
 * COMPLETED only if ALL tasks are COMPLETED.
 * PENDING if any task is PENDING or if there are no tasks.
 * This is the single source of truth — never duplicated elsewhere.
 */
export function computeOverallStatus(
  tasks: { taskStatus: TaskStatus }[]
): "PENDING" | "COMPLETED" {
  if (tasks.length === 0) return "PENDING"
  return tasks.every((t) => t.taskStatus === TaskStatus.COMPLETED)
    ? "COMPLETED"
    : "PENDING"
}
