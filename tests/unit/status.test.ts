import { describe, it, expect } from "vitest"
import { computeOverallStatus } from "@/lib/utils/status"

describe("computeOverallStatus", () => {
  it("returns COMPLETED when all tasks are COMPLETED", () => {
    const tasks = [
      { taskStatus: "COMPLETED" as const },
      { taskStatus: "COMPLETED" as const },
      { taskStatus: "COMPLETED" as const },
    ]
    expect(computeOverallStatus(tasks)).toBe("COMPLETED")
  })

  it("returns PENDING when at least one task is PENDING", () => {
    const tasks = [
      { taskStatus: "COMPLETED" as const },
      { taskStatus: "PENDING" as const },
    ]
    expect(computeOverallStatus(tasks)).toBe("PENDING")
  })

  it("returns PENDING when all tasks are PENDING", () => {
    const tasks = [
      { taskStatus: "PENDING" as const },
      { taskStatus: "PENDING" as const },
    ]
    expect(computeOverallStatus(tasks)).toBe("PENDING")
  })

  it("returns PENDING for empty task array (no tasks = not done)", () => {
    expect(computeOverallStatus([])).toBe("PENDING")
  })

  it("returns COMPLETED for a single completed task", () => {
    expect(computeOverallStatus([{ taskStatus: "COMPLETED" as const }])).toBe("COMPLETED")
  })

  it("returns PENDING for a single pending task", () => {
    expect(computeOverallStatus([{ taskStatus: "PENDING" as const }])).toBe("PENDING")
  })
})
