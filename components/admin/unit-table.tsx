"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { deleteUnitAction } from "@/app/actions/units"
import { Pagination } from "@/components/admin/pagination"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import type { AdminUnit } from "@/types"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

interface UnitTableProps {
  data: AdminUnit[]
  page: number
  totalPages: number
  isSuperAdmin: boolean
}

export function UnitTable({ data, page, totalPages, isSuperAdmin }: UnitTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deleteTarget, setDeleteTarget] = useState<AdminUnit | null>(null)
  const [previewUnit, setPreviewUnit] = useState<AdminUnit | null>(null)
  const [search, setSearch] = useState("")

  function confirmDelete() {
    if (!deleteTarget) return
    startTransition(async () => {
      const result = await deleteUnitAction(deleteTarget.id)
      setDeleteTarget(null)
      if (!result.success) alert(result.error)
    })
  }

  const filtered = data.filter((u) => {
    const q = search.toLowerCase()
    return (
      !q ||
      u.unitBrand.toLowerCase().includes(q) ||
      u.unitModel.toLowerCase().includes(q) ||
      u.ownerName.toLowerCase().includes(q) ||
      u.plateNumber.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-4">
      {/* Section header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#181D27]">Data Kendaraan</h2>
          <p className="mt-0.5 text-sm text-[#535862]">Lihat detail kendaraan</p>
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
            placeholder="Cari kendaraan..."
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
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Kendaraan</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Pemilik</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Nomor Polisi</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Regional</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Est. Keluar</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Task</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-sm text-[#717680]">
                  Belum ada unit terdaftar
                </td>
              </tr>
            )}
            {filtered.map((unit, i) => (
              <tr
                key={unit.id}
                className={`border-b border-[#E9EAEB] ${i % 2 === 0 ? "bg-[#FDFDFD]" : "bg-white"}`}
              >
                <td className="px-6 py-4 text-sm font-medium text-[#181D27]">
                  {unit.unitBrand} {unit.unitModel}
                </td>
                <td className="px-6 py-4 text-sm text-[#414651]">{unit.ownerName}</td>
                <td className="px-6 py-4 font-mono text-sm text-[#414651]">{unit.plateNumber}</td>
                <td className="px-6 py-4 text-sm text-[#414651]">
                  {REGIONAL_LABEL[unit.regional] ?? unit.regional}
                </td>
                <td className="px-6 py-4 text-sm text-[#414651]">
                  {format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })}
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={unit.overallStatus} />
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => setPreviewUnit(unit)}
                    className="text-sm font-medium text-[#414651] hover:text-[#181D27] hover:underline"
                    title="Lihat daftar pengerjaan"
                  >
                    {unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length}/
                    {unit.tasks.length}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/units/${unit.id}/work-order`}
                      target="_blank"
                      title="Work Order Teknisi"
                      className="rounded p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                    >
                      <IconWorkOrder />
                    </Link>
                    <Link
                      href={`/admin/units/${unit.id}/invoice`}
                      target="_blank"
                      title="Download Invoice"
                      className="rounded p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                    >
                      <IconInvoice />
                    </Link>
                    <Link
                      href={`/admin/units/${unit.id}/edit`}
                      title="Edit unit"
                      className="rounded p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                    >
                      <IconEdit />
                    </Link>
                    {isSuperAdmin && (
                      <button
                        onClick={() => setDeleteTarget(unit)}
                        title="Hapus unit"
                        className="rounded p-1.5 text-[#717680] hover:bg-red-50 hover:text-red-500"
                      >
                        <IconTrash />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-[#717680]">Belum ada unit terdaftar</p>
        )}
        {filtered.map((unit) => (
          <div key={unit.id} className="rounded-xl border border-[#E9EAEB] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-[#181D27]">
                  {unit.unitBrand} {unit.unitModel}
                </p>
                <p className="mt-0.5 text-xs text-[#717680]">{unit.ownerName} · {unit.plateNumber}</p>
              </div>
              <StatusBadge status={unit.overallStatus} />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <span className="text-xs text-[#717680]">Cabang</span>
              <span className="text-xs text-[#717680]">Est. Keluar</span>
              <span className="text-sm text-[#414651]">{REGIONAL_LABEL[unit.regional] ?? unit.regional}</span>
              <span className="text-sm text-[#414651]">{format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })}</span>
            </div>

            {/* Task progress — clickable */}
            <button
              onClick={() => setPreviewUnit(unit)}
              className="mt-3 w-full text-left"
            >
              <div className="mb-1.5 flex justify-between text-xs text-[#717680]">
                <span>Pengerjaan</span>
                <span className="font-medium text-[#414651] hover:underline">
                  {unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length}/
                  {unit.tasks.length} selesai
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-[#E9EAEB]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[#17B26A]"
                  style={{
                    width: unit.tasks.length > 0
                      ? `${(unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length / unit.tasks.length) * 100}%`
                      : "0%",
                  }}
                />
              </div>
            </button>

            <div className="mt-3 flex items-center justify-between border-t border-[#E9EAEB] pt-3">
              <Link
                href={`/admin/units/${unit.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2a2a2a]"
              >
                Kelola
              </Link>
              <div className="flex items-center gap-1">
                <Link
                  href={`/admin/units/${unit.id}/work-order`}
                  target="_blank"
                  title="Work Order Teknisi"
                  className="rounded p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                >
                  <IconWorkOrder />
                </Link>
                <Link
                  href={`/admin/units/${unit.id}/invoice`}
                  target="_blank"
                  title="Download Invoice"
                  className="rounded p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
                >
                  <IconInvoice />
                </Link>
                {isSuperAdmin && (
                  <button
                    onClick={() => setDeleteTarget(unit)}
                    title="Hapus unit"
                    className="rounded p-1.5 text-[#717680] hover:bg-red-50 hover:text-red-500"
                  >
                    <IconTrash />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} />

      {/* Task preview modal */}
      {previewUnit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setPreviewUnit(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#717680]">Daftar Pengerjaan</p>
                <h3 className="mt-0.5 text-base font-semibold text-[#181D27]">
                  {previewUnit.unitBrand} {previewUnit.unitModel}
                </h3>
              </div>
              <button
                onClick={() => setPreviewUnit(null)}
                className="shrink-0 rounded p-1 text-[#717680] hover:bg-zinc-100"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {previewUnit.tasks.length === 0 ? (
                <p className="py-4 text-center text-sm text-[#717680]">Belum ada pengerjaan.</p>
              ) : (
                previewUnit.tasks.map((task) => {
                  const done = task.taskStatus === "COMPLETED"
                  return (
                    <div key={task.id} className="flex items-center gap-3 rounded-lg border border-[#E9EAEB] px-3 py-2.5">
                      {done ? (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17B26A]">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      ) : (
                        <span className="h-5 w-5 shrink-0 rounded-full border-2 border-[#D5D7DA]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-medium ${done ? "text-[#A4A7AE] line-through" : "text-[#414651]"}`}>
                          {task.taskName}
                        </p>
                        {task.description && (
                          <p className="mt-0.5 truncate text-xs text-[#717680]">{task.description}</p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#E9EAEB] pt-4">
              <p className="text-xs text-[#717680]">
                {previewUnit.tasks.filter((t) => t.taskStatus === "COMPLETED").length}/{previewUnit.tasks.length} selesai
              </p>
              <Link
                href={`/admin/units/${previewUnit.id}/edit?tab=pengerjaan`}
                onClick={() => setPreviewUnit(null)}
                className="rounded-lg bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2a2a2a]"
              >
                Kelola Pengerjaan →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => !isPending && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#181D27]">Hapus Unit Ini?</h2>
            <p className="mt-1 text-sm text-[#535862]">
              Semua data pengerjaan akan ikut terhapus secara permanen.
            </p>
            <div className="mt-4 space-y-1.5 rounded-xl bg-zinc-50 px-4 py-3 text-sm">
              <Row label="Kendaraan" value={`${deleteTarget.unitBrand} ${deleteTarget.unitModel}`} />
              <Row label="Pemilik" value={deleteTarget.ownerName} />
              <Row label="Nopol" value={deleteTarget.plateNumber} mono />
              <Row label="Cabang" value={REGIONAL_LABEL[deleteTarget.regional] ?? deleteTarget.regional} />
              <Row label="Task" value={`${deleteTarget.tasks.length} pengerjaan`} />
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={confirmDelete}
                disabled={isPending}
                className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isPending ? "Menghapus..." : "Ya, Hapus"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={isPending}
                className="flex-1 rounded-lg border border-[#E9EAEB] py-2 text-sm text-[#414651] hover:bg-zinc-50 disabled:opacity-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#717680]">{label}</span>
      <span className={`font-medium text-[#414651] ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  )
}

function IconWorkOrder() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M8 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2" />
      <path d="M9 12l2 2 4-4" />
      <line x1="9" y1="17" x2="15" y2="17" />
    </svg>
  )
}

function IconInvoice() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

function IconEdit() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function StatusBadge({ status }: { status: "PENDING" | "COMPLETED" }) {
  const dot = status === "COMPLETED" ? "#17B26A" : "#F79009"
  const label = status === "COMPLETED" ? "Selesai" : "Proses"
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5D7DA] bg-white px-2.5 py-1 text-sm font-medium text-[#414651] shadow-xs">
      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
      {label}
    </span>
  )
}
