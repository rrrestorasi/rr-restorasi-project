"use client"

import { useState } from "react"
import { UnitForm } from "@/components/admin/unit-form"
import { UnitStepper } from "@/components/admin/unit-stepper"
import { TaskList } from "@/components/admin/task-list"
import type { AdminUnit } from "@/types"
import type { UnitTask } from "@prisma/client"

interface UnitEditTabsProps {
  unit: AdminUnit
  tasks: UnitTask[]
  isSuperAdmin: boolean
  defaultTab: "info" | "pengerjaan"
  stepperMode?: boolean
}

export function UnitEditTabs({ unit, tasks, isSuperAdmin, defaultTab, stepperMode }: UnitEditTabsProps) {
  const [tab, setTab] = useState<"info" | "pengerjaan">(defaultTab)

  const step = tab === "info" ? 1 : 2

  return (
    <div className="space-y-6">
      {/* Stepper as navigation */}
      <UnitStepper
        step={step}
        onStepClick={(s) => setTab(s === 1 ? "info" : "pengerjaan")}
      />

      {tab === "info" && (
        <div className="w-full">
          <UnitForm
            unit={unit}
            isSuperAdmin={isSuperAdmin}
            onSuccess={() => setTab("pengerjaan")}
          />
        </div>
      )}

      {tab === "pengerjaan" && (
        <TaskList
          tasks={tasks}
          unitId={unit.id}
          isSuperAdmin={isSuperAdmin}
          stepperMode={stepperMode}
          onStepperBack={() => setTab("info")}
        />
      )}
    </div>
  )
}
