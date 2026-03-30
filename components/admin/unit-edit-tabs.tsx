"use client"

import { useState } from "react"
import { UnitForm } from "@/components/admin/unit-form"
import { UnitStepper } from "@/components/admin/unit-stepper"
import { TaskList } from "@/components/admin/task-list"
import { PaymentForm } from "@/components/admin/payment-form"
import type { AdminUnit } from "@/types"
import type { UnitTask } from "@prisma/client"

interface UnitEditTabsProps {
  unit: AdminUnit
  tasks: UnitTask[]
  isSuperAdmin: boolean
  defaultTab: "info" | "pengerjaan" | "pembayaran"
  stepperMode?: boolean
}

export function UnitEditTabs({ unit, tasks, isSuperAdmin, defaultTab, stepperMode }: UnitEditTabsProps) {
  const [tab, setTab] = useState<"info" | "pengerjaan" | "pembayaran">(defaultTab)

  const step = tab === "info" ? 1 : tab === "pengerjaan" ? 2 : 3

  return (
    <div className="space-y-6">
      {/* Stepper as navigation */}
      <UnitStepper
        step={step}
        onStepClick={(s) => setTab(s === 1 ? "info" : s === 2 ? "pengerjaan" : "pembayaran")}
      />

      {tab === "info" && (
        <UnitForm
          unit={unit}
          isSuperAdmin={isSuperAdmin}
          onSuccess={() => setTab("pengerjaan")}
        />
      )}

      {tab === "pengerjaan" && (
        <TaskList
          tasks={tasks}
          unitId={unit.id}
          isSuperAdmin={isSuperAdmin}
          stepperMode={stepperMode}
          onStepperBack={() => setTab("info")}
          onStepperNext={() => setTab("pembayaran")}
        />
      )}

      {tab === "pembayaran" && (
        <PaymentForm
          unit={unit}
          onBack={() => setTab("pengerjaan")}
          stepperMode={stepperMode}
        />
      )}
    </div>
  )
}
