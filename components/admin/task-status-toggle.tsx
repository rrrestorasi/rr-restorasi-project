"use client"

import { useTransition, useOptimistic } from "react"
import { toggleTaskStatusAction } from "@/app/actions/tasks"
import type { TaskStatus } from "@prisma/client"

interface TaskStatusToggleProps {
  taskId: string
  unitId: string
  status: TaskStatus
  onRequestComplete?: (taskId: string) => void
}

export function TaskStatusToggle({ taskId, unitId, status, onRequestComplete }: TaskStatusToggleProps) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status)
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    // PENDING → COMPLETED: delegate to parent for photo upload flow
    if (optimisticStatus === "PENDING" && onRequestComplete) {
      onRequestComplete(taskId)
      return
    }

    // COMPLETED → PENDING: toggle directly
    const next: TaskStatus = "PENDING"
    startTransition(async () => {
      setOptimisticStatus(next)
      const result = await toggleTaskStatusAction(taskId, unitId, optimisticStatus)
      if (!result.success) alert(result.error)
    })
  }

  const isCompleted = optimisticStatus === "COMPLETED"

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition disabled:opacity-60 ${
        isCompleted
          ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647] hover:bg-[#d1fae5]"
          : "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708] hover:bg-[#fef3c7]"
      }`}
    >
      {isCompleted ? (
        <svg className="draw-check -mx-0.5" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="M2.5 6.5l2.3 2.2L9.5 3.5" stroke="#17B26A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-[#F79009]" />
      )}
      {isCompleted ? "Selesai" : "Dalam Proses"}
    </button>
  )
}
