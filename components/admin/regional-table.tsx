"use client"

import { useState } from "react"
import Link from "next/link"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

interface RegionalRow {
  regional: string
  total: number
  pending: number
  completed: number
}

export function RegionalTable({ data }: { data: RegionalRow[] }) {
  const [search, setSearch] = useState("")

  const filtered = data.filter((r) =>
    REGIONAL_LABEL[r.regional]?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      {/* Section header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#181D27]">Data Cabang</h2>
          <p className="mt-0.5 text-sm text-[#535862]">Lihat detail per cabang</p>
        </div>
        <div className="relative w-full sm:w-64">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]"
            width="16" height="16" viewBox="0 0 20 20" fill="none"
          >
            <path
              d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
              stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"
            />
          </svg>
          <input
            type="text"
            placeholder="Cari cabang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[#D5D7DA] bg-white py-2 pl-9 pr-3 text-sm text-[#181D27] shadow-xs placeholder:text-[#717680] focus:outline-none focus:ring-2 focus:ring-[#181D27]/10"
          />
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-[#E9EAEB] bg-white shadow-sm sm:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#E9EAEB] bg-white">
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Cabang</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Total</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Proses</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Selesai</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Completion</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => {
              const pct = r.total > 0 ? Math.round((r.completed / r.total) * 100) : 0
              return (
                <tr
                  key={r.regional}
                  className={`border-b border-[#E9EAEB] ${i % 2 === 0 ? "bg-[#FDFDFD]" : "bg-white"}`}
                >
                  <td className="px-6 py-4 text-sm font-medium text-[#181D27]">
                    {REGIONAL_LABEL[r.regional]}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-[#181D27]">{r.total}</td>
                  <td className="px-6 py-4">
                    <StatusBadge count={r.pending} color="orange" />
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge count={r.completed} color="green" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#E9EAEB]">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-[#17B26A]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-9 text-right text-sm font-medium text-[#414651]">{pct}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/units?regional=${r.regional}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#535862] hover:text-[#181D27]"
                    >
                      Lihat Unit
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-[#717680]">
                  Tidak ada data cabang ditemukan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {filtered.map((r) => {
          const pct = r.total > 0 ? Math.round((r.completed / r.total) * 100) : 0
          return (
            <div key={r.regional} className="rounded-xl border border-[#E9EAEB] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold text-[#181D27]">{REGIONAL_LABEL[r.regional]}</span>
                <Link
                  href={`/admin/units?regional=${r.regional}`}
                  className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#535862] hover:text-[#181D27]"
                >
                  Lihat Unit
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
              <div className="mb-3 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <p className="text-xs text-[#717680]">Total</p>
                  <p className="font-semibold text-[#181D27]">{r.total}</p>
                </div>
                <div>
                  <p className="text-xs text-[#717680]">Proses</p>
                  <div className="mt-0.5"><StatusBadge count={r.pending} color="orange" /></div>
                </div>
                <div>
                  <p className="text-xs text-[#717680]">Selesai</p>
                  <div className="mt-0.5"><StatusBadge count={r.completed} color="green" /></div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#E9EAEB]">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-[#17B26A]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-[#414651]">{pct}%</span>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <p className="py-4 text-center text-sm text-[#717680]">Tidak ada data cabang ditemukan</p>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ count, color }: { count: number; color: "orange" | "green" }) {
  const dot = color === "orange" ? "#F79009" : "#17B26A"
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5D7DA] bg-white px-2.5 py-1 text-sm font-medium text-[#414651] shadow-xs">
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: dot }}
      />
      {count}
    </span>
  )
}
