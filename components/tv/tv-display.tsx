"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import Image from "next/image"
import type { PublicUnit } from "@/types"

const PAGE_SIZE = 4        // 2 cols × 2 rows
const MAX_TASKS = 4        // 2 cols × 2 rows task grid per card
const AUTO_SCROLL_MS = 12000
const DATA_REFRESH_MS = 60000
const PROGRESS_TICK_MS = 100 // timer tick for auto-scroll progress bar

const TIMEZONE: Record<string, string> = {
  BALI: "Asia/Makassar",  // WITA UTC+8
  JKT:  "Asia/Jakarta",   // WIB  UTC+7
  SBY:  "Asia/Jakarta",   // WIB  UTC+7
}

const TIMEZONE_LABEL: Record<string, string> = {
  BALI: "WITA",
  JKT:  "WIB",
  SBY:  "WIB",
}

interface TVDisplayProps {
  units: PublicUnit[]
  regional: string
  regionalLabel: string
}

export function TVDisplay({ units, regional, regionalLabel }: TVDisplayProps) {
  const timezone = TIMEZONE[regional] ?? "Asia/Jakarta"
  const tzLabel  = TIMEZONE_LABEL[regional] ?? "WIB"
  const router = useRouter()
  const [page, setPage] = useState(0)
  const [scrollPct, setScrollPct] = useState(0)
  const [now, setNow] = useState(new Date())

  const totalPages = Math.max(1, Math.ceil(units.length / PAGE_SIZE))
  const pageUnits = units.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  // Auto-pagination + progress bar
  useEffect(() => {
    if (totalPages <= 1) return
    setScrollPct(0)
    const tick = PROGRESS_TICK_MS
    const steps = AUTO_SCROLL_MS / tick
    let count = 0
    const timer = setInterval(() => {
      count++
      setScrollPct(Math.min(100, (count / steps) * 100))
      if (count >= steps) {
        count = 0
        setScrollPct(0)
        setPage((p) => (p + 1) % totalPages)
      }
    }, tick)
    return () => clearInterval(timer)
  }, [totalPages, page])

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), DATA_REFRESH_MS)
    return () => clearInterval(timer)
  }, [router])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const timeStr = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: timezone })
  const dateStr = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: timezone })

  return (
    <div
      className="flex h-screen flex-col overflow-hidden"
      style={{ background: "#0C0E12", color: "#FFFFFF", fontFamily: "var(--font-montserrat)" }}
    >
      {/* ── Header ── */}
      <header
        className="flex shrink-0 items-center justify-between px-10"
        style={{ height: 72, borderBottom: "1px solid #22262F" }}
      >
        <Image src="/logo.png" alt="RR Restorasi" width={140} height={36} className="brightness-0 invert" priority />
        <p className="text-base font-semibold uppercase tracking-widest" style={{ color: "#94979C" }}>
          Status Kendaraan — {regionalLabel}
        </p>
        <div className="text-right">
          <p className="text-3xl font-bold tabular-nums">
            {timeStr}
            <span className="ml-2 text-base font-semibold" style={{ color: "#94979C" }}>{tzLabel}</span>
          </p>
          <p className="text-xs font-medium uppercase" style={{ color: "#94979C" }}>{dateStr}</p>
        </div>
      </header>

      {/* ── Grid ── */}
      <main className="flex-1 overflow-hidden p-6">
        {units.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-2xl font-medium" style={{ color: "#535862" }}>
              Tidak ada kendaraan yang perlu ditampilkan saat ini
            </p>
          </div>
        ) : (
          <div
            className="grid h-full gap-4"
            style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" }}
          >
            {pageUnits.map((unit) => {
              const completedCount = unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length
              const totalTasks = unit.tasks.length
              const isCompleted = unit.overallStatus === "COMPLETED"
              const pct = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0
              const visibleTasks = unit.tasks.slice(0, MAX_TASKS)
              const hiddenCount = totalTasks - visibleTasks.length

              return (
                <div
                  key={unit.id}
                  className="flex min-h-0 flex-col overflow-hidden rounded-2xl"
                  style={{ background: "#13161B", border: "1px solid #22262F" }}
                >
                  {/* ── Zone 1: Header (shrink-0) ── */}
                  <div
                    className="flex shrink-0 items-start justify-between gap-3"
                    style={{ padding: "16px 20px 12px" }}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate font-bold uppercase leading-tight text-white"
                        style={{ fontSize: 26 }}
                      >
                        {unit.unitBrand} {unit.unitModel}
                      </p>
                      <p className="mt-0.5 font-semibold uppercase tracking-wider" style={{ fontSize: 17, color: "#94979C" }}>
                        {unit.plateNumber}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full font-bold"
                      style={{
                        fontSize: 13,
                        padding: "5px 14px",
                        whiteSpace: "nowrap",
                        ...(isCompleted
                          ? { background: "#053321", border: "1px solid #085D3A", color: "#75E0A7" }
                          : { background: "#4E1D09", border: "1px solid #93370D", color: "#FEC84B" }),
                      }}
                    >
                      {isCompleted ? "SELESAI" : "PROSES"}
                    </span>
                  </div>

                  {/* ── Content section (fills remaining card height) ── */}
                  <div
                    className="flex min-h-0 flex-1 flex-col rounded-2xl"
                    style={{
                      background: "#0C0E12",
                      border: "1px solid #22262F",
                      padding: "14px 20px 16px",
                    }}
                  >
                    {/* Task list — 2×2 grid, shrink-0 so always fully visible */}
                    <div className="shrink-0">
                      {totalTasks === 0 ? (
                        <p className="uppercase" style={{ fontSize: 15, color: "#535862" }}>Belum ada pengerjaan</p>
                      ) : (
                        <div
                          className="grid"
                          style={{ gridTemplateColumns: "1fr 1fr", gap: "10px 20px" }}
                        >
                          {visibleTasks.map((task) => {
                            const done = task.taskStatus === "COMPLETED"
                            return (
                              <div key={task.id} className="flex min-w-0 items-center gap-2">
                                {done ? (
                                  <span
                                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                                    style={{ background: "#17B26A" }}
                                  >
                                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  </span>
                                ) : (
                                  <span
                                    className="h-5 w-5 shrink-0 rounded-full border-2"
                                    style={{ borderColor: "#414651" }}
                                  />
                                )}
                                <span
                                  className="truncate font-medium uppercase"
                                  style={{
                                    fontSize: 16,
                                    color: done ? "#535862" : "#FFFFFF",
                                    textDecoration: done ? "line-through" : "none",
                                  }}
                                >
                                  {task.taskName}
                                </span>
                              </div>
                            )
                          })}
                          {/* "+X pengerjaan lain" spans full width if tasks overflow */}
                          {hiddenCount > 0 && (
                            <div
                              className="font-medium uppercase"
                              style={{ gridColumn: "1 / -1", fontSize: 14, color: "#717680" }}
                            >
                              +{hiddenCount} pengerjaan lain
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Spacer — pushes footer to bottom */}
                    <div className="flex-1" />

                    {/* Progress + estimasi — always at bottom */}
                    <div className="shrink-0 space-y-2 border-t pt-3" style={{ borderColor: "#22262F" }}>
                      <p className="font-medium uppercase text-white" style={{ fontSize: 14 }}>
                        Estimasi {format(new Date(unit.estimatedExit), "d MMMM yyyy", { locale: id })}
                      </p>
                      <div
                        className="relative w-full overflow-hidden rounded-full"
                        style={{ height: 12, background: "#232826" }}
                      >
                        <div
                          className="absolute left-0 top-0 h-full rounded-full"
                          style={{ background: "#17B26A", width: `${pct}%` }}
                        />
                      </div>
                      <p className="font-semibold uppercase" style={{ fontSize: 15, color: "#C5C4C4" }}>
                        {completedCount}/{totalTasks} Pengerjaan Selesai
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="shrink-0" style={{ borderTop: "1px solid #22262F" }}>
        {/* Auto-scroll progress bar */}
        {totalPages > 1 && (
          <div className="w-full" style={{ height: 3, background: "#22262F" }}>
            <div
              className="h-full"
              style={{ width: `${scrollPct}%`, background: "#17B26A", transition: `width ${PROGRESS_TICK_MS}ms linear` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between px-10 py-3">
          {/* Kiri: total kendaraan */}
          <p className="font-semibold uppercase" style={{ fontSize: 15, color: "#535862" }}>
            {units.length} kendaraan aktif
          </p>

          {/* Tengah: numbered page buttons */}
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-medium uppercase" style={{ fontSize: 14, color: "#717680" }}>Halaman</span>
              {Array.from({ length: totalPages }).map((_, i) => (
                <span
                  key={i}
                  className="flex items-center justify-center rounded-lg font-bold tabular-nums"
                  style={{
                    width: 36,
                    height: 36,
                    fontSize: 16,
                    background: i === page ? "#FFFFFF" : "#22262F",
                    color: i === page ? "#0C0E12" : "#535862",
                  }}
                >
                  {i + 1}
                </span>
              ))}
              <span className="font-medium uppercase" style={{ fontSize: 14, color: "#717680" }}>dari {totalPages}</span>
            </div>
          )}

          {/* Kanan: range kendaraan yang ditampilkan */}
          <p className="font-semibold uppercase" style={{ fontSize: 15, color: "#535862" }}>
            {totalPages > 1
              ? `Menampilkan ${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, units.length)}`
              : "\u00a0"}
          </p>
        </div>
      </footer>
    </div>
  )
}
