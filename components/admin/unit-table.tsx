"use client"

import { EmptyState } from "@/components/admin/empty-state"
import { SearchX, Car, EllipsisVertical, ArrowDown, ArrowUp, ArrowDownUp } from "lucide-react"
import { SlideConfirm } from "@/components/admin/slide-confirm"
import { useSetParam } from "@/components/admin/unit-list-controls"
import type { UnitSort } from "@/lib/db/unit-sort"

import { useEffect, useId, useRef, useState, useTransition } from "react"
import { useFlip } from "@/components/admin/motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { deleteUnitAction } from "@/app/actions/units"
import { Pagination } from "@/components/admin/pagination"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import type { AdminUnit, PaymentStatus } from "@/types"
import { PAYMENT_LABEL } from "@/lib/utils/payment"
import { rupiah } from "@/lib/utils/rupiah"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

interface UnitTableProps {
  data: AdminUnit[]
  page: number
  totalPages: number
  showRegional: boolean
  searching?: boolean
  sort?: UnitSort
}

export function UnitTable({ data, page, totalPages, showRegional, searching, sort = "recent" }: UnitTableProps) {
  const setParam = useSetParam()
  // Click a date header: newest/nearest first, click again to flip.
  const SortTh = ({ label, desc, asc }: { label: string; desc: UnitSort; asc: UnitSort }) => {
    const on = sort === desc || sort === asc
    const next = sort === desc ? asc : desc
    return (
      <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]" aria-sort={on ? (sort === asc ? "ascending" : "descending") : undefined}>
        <button type="button" onClick={() => setParam("sort", next)} className={`inline-flex items-center gap-1 rounded-full hover:text-[#181D27] ${on ? "text-[#181D27]" : ""}`}>
          {label}
          {on ? (sort === asc ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowDownUp size={12} className="opacity-40" />}
        </button>
      </th>
    )
  }
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteTarget, setDeleteTarget] = useState<AdminUnit | null>(null)
  const [previewUnit, setPreviewUnit] = useState<AdminUnit | null>(null)

  // Hapus ditunda 3 detik supaya bisa diurungkan; unit disembunyikan dulu.
  const [undo, setUndo] = useState<AdminUnit | null>(null)
  const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendingDelete = useRef<AdminUnit | null>(null)

  function commitDelete() {
    clearTimeout(undoTimer.current)
    const unit = pendingDelete.current
    pendingDelete.current = null
    setUndo(null)
    if (!unit) return
    startTransition(async () => {
      const result = await deleteUnitAction(unit.id)
      if (!result.success) {
        alert(result.error)
        setHidden((h) => h.filter((id) => id !== unit.id))
        return
      }
      router.refresh()
    })
  }
  const [hidden, setHidden] = useState<string[]>([])

  function confirmDelete() {
    if (!deleteTarget) return
    commitDelete() // hapus sebelumnya yang masih menunggu langsung dijalankan
    pendingDelete.current = deleteTarget
    setHidden((h) => [...h, deleteTarget.id])
    setUndo(deleteTarget)
    setDeleteTarget(null)
    undoTimer.current = setTimeout(commitDelete, 3000)
  }

  function undoDelete() {
    clearTimeout(undoTimer.current)
    const unit = pendingDelete.current
    pendingDelete.current = null
    setUndo(null)
    if (unit) setHidden((h) => h.filter((id) => id !== unit.id))
  }

  // Pindah halaman / tutup tab sebelum 3 detik: hapus tetap dijalankan.
  useEffect(() => {
    const flush = () => {
      const unit = pendingDelete.current
      if (!unit) return
      pendingDelete.current = null
      clearTimeout(undoTimer.current)
      void deleteUnitAction(unit.id)
    }
    addEventListener("pagehide", flush)
    return () => {
      removeEventListener("pagehide", flush)
      flush()
    }
  }, [])

  const filtered = data.filter((u) => !hidden.includes(u.id))
  const tableRef = useRef<HTMLTableSectionElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const order = filtered.map((u) => u.id).join()
  useFlip(tableRef, order)
  useFlip(cardsRef, order)
  const empty = searching
    ? <EmptyState icon={SearchX} title="Tidak ada unit yang cocok" hint="Coba nopol, nama pemilik, atau merek lain" />
    : <EmptyState icon={Car} title="Belum ada unit" hint="Unit yang ditambahkan akan muncul di sini" />


  return (
    <div className="space-y-4">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#E9EAEB] glass md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-black/5 bg-white/50">
              <th className="whitespace-nowrap px-4 py-2.5 text-left text-xs font-medium text-[#717680]">No. Invoice</th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]">Kendaraan</th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]">Nopol</th>
              {showRegional && <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]">Cabang</th>}
              <SortTh label="Tgl. Masuk" desc="entry_desc" asc="entry_asc" />
              <SortTh label="Est. Keluar" desc="exit_desc" asc="exit_asc" />
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]">Pengerjaan</th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[#717680]">Pembayaran</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody ref={tableRef}>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={showRegional ? 9 : 8}>{empty}</td>
              </tr>
            )}
            {filtered.map((unit) => (
              <tr
                key={unit.id}
                data-flip={unit.id}
                className="border-b border-black/5 transition duration-200 last:border-0 hover:bg-white/60"
              >
                <td className="whitespace-nowrap px-4 py-3 text-sm tabular-nums text-[#717680]">{unit.invoiceNo}</td>
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-[#181D27]">{unit.unitBrand} {unit.unitModel}</p>
                  <p className="text-xs text-[#717680]">{unit.ownerName}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-[#414651]">{unit.plateNumber}</td>
                {showRegional && (
                  <td className="px-4 py-3 text-sm text-[#414651]">
                    {REGIONAL_LABEL[unit.regional] ?? unit.regional}
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3 text-sm text-[#414651]">
                  {format(new Date(unit.entryDate), "d MMM yyyy", { locale: id })}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-[#414651]">
                  {format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })}
                </td>
                <td className="px-4 py-3">
                  <Progress unit={unit} onClick={() => setPreviewUnit(unit)} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <p className="text-sm font-medium tabular-nums text-[#181D27]">{unit.total ? rupiah(unit.total) : "—"}</p>
                  <PayBadge status={unit.paymentStatus} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <ActionMenu unit={unit} onDelete={() => setDeleteTarget(unit)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile/tablet cards */}
      <div ref={cardsRef} className="stagger space-y-3 md:hidden">
        {filtered.length === 0 && (
          empty
        )}
        {filtered.map((unit) => (
          <MobileUnitCard
            key={unit.id}
            unit={unit}
            regional={showRegional ? REGIONAL_LABEL[unit.regional] ?? unit.regional : undefined}
            onPreview={() => setPreviewUnit(unit)}
            onDelete={() => setDeleteTarget(unit)}
          />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} />

      {/* Task preview modal */}
      {previewUnit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => setPreviewUnit(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#E9EAEB] bg-white p-6 shadow-xl"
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
                className="shrink-0 rounded-full p-1 text-[#717680] hover:bg-zinc-100"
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
                    <div key={task.id} className="flex items-center gap-3 rounded-lg border border-[#D5D7DA] bg-white px-3 py-2.5">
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
                className="rounded-full btn-gradient px-3 py-1.5 text-xs font-semibold text-white"
              >
                Kelola Pengerjaan →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {undo && (
        <div role="status" className="toast-in fixed inset-x-4 bottom-[calc(92px+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm overflow-hidden rounded-2xl bg-[#181D27] text-white shadow-xl lg:bottom-6">
          <div className="flex items-center gap-3 px-4 py-3">
            <p className="min-w-0 flex-1 truncate text-sm">
              <span className="font-semibold">{undo.unitBrand} {undo.unitModel}</span> dihapus
            </p>
            <button onClick={undoDelete} className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold hover:bg-white/25">
              Urungkan
            </button>
          </div>
          <div key={undo.id} className="toast-timer h-1 bg-white/40" />
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => !isPending && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#E9EAEB] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#181D27]">Hapus Unit Ini?</h2>
            <p className="mt-1 text-sm text-[#535862]">
              Semua data pengerjaan akan ikut terhapus secara permanen.
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg bg-zinc-50 px-4 py-3 text-sm">
              <Row label="Kendaraan" value={`${deleteTarget.unitBrand} ${deleteTarget.unitModel}`} />
              <Row label="Pemilik" value={deleteTarget.ownerName} />
              <Row label="Nopol" value={deleteTarget.plateNumber} />
              <Row label="Cabang" value={REGIONAL_LABEL[deleteTarget.regional] ?? deleteTarget.regional} />
              <Row label="Task" value={`${deleteTarget.tasks.length} pengerjaan`} />
            </div>
            <div className="mt-5 space-y-2">
              <SlideConfirm label="Geser untuk hapus" busyLabel="Menghapus..." busy={isPending} onConfirm={confirmDelete} />
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={isPending}
                className="w-full rounded-full py-2.5 text-sm font-medium text-[#414651] hover:bg-zinc-50 disabled:opacity-50"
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#717680]">{label}</span>
      <span className={`font-medium text-[#414651]`}>{value}</span>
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

export function IconInvoice() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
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

export function IconTrash() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

/** Tombol titik tiga. Popover bawaan browser: tampil di atas tabel (tidak terpotong overflow), tutup lewat klik luar / Esc. */
function ActionMenu({ unit, onDelete }: { unit: AdminUnit; onDelete: () => void }) {
  const menuId = useId()
  const menu = useRef<HTMLDivElement>(null)
  const close = () => menu.current?.hidePopover()
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium"
  const normal = `${item} text-[#414651] hover:bg-zinc-100`

  // Dipasang sebelum popover terbuka; dibuka ke atas kalau ruang di bawah tidak cukup.
  function place(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const up = r.bottom + 200 > innerHeight
    Object.assign(menu.current!.style, {
      inset: "auto",
      right: `${document.documentElement.clientWidth - r.right}px`,
      ...(up ? { bottom: `${innerHeight - r.top + 4}px` } : { top: `${r.bottom + 4}px` }),
    })
    addEventListener("scroll", close, { capture: true, once: true })
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        onClick={place}
        aria-label={`Aksi untuk ${unit.unitBrand} ${unit.unitModel}`}
        title="Aksi"
        className="act rounded-full p-1.5 text-[#717680] hover:bg-zinc-100 hover:text-[#181D27]"
      >
        <EllipsisVertical size={18} />
      </button>
      <div ref={menu} id={menuId} popover="auto" onClick={close} className="w-48 rounded-xl border border-[#E9EAEB] bg-white p-1 shadow-lg">
        <Link href={`/admin/units/${unit.id}/work-order`} target="_blank" className={normal}><IconWorkOrder />Work Order</Link>
        <Link href={`/admin/units/${unit.id}/invoice`} target="_blank" className={normal}><IconInvoice />Invoice</Link>
        <Link href={`/admin/units/${unit.id}/edit`} className={normal}><IconEdit />Edit</Link>
        <button type="button" onClick={onDelete} className={`${item} text-[#F04438] hover:bg-red-50`}><IconTrash />Hapus</button>
      </div>
    </>
  )
}

/** Phone list card: car (≤2 lines) + plate top-right, owner, status pills in a row, dates, progress, actions. */
function MobileUnitCard({ unit, regional, onPreview, onDelete }: {
  unit: AdminUnit
  regional?: string
  onPreview: () => void
  onDelete: () => void
}) {
  const done = unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length
  const total = unit.tasks.length
  // Optical centring: Plus Jakarta lowercase sits ~1px low and the dot side reads wider, so 1px up and pl-2.
  const pill = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5D7DA] bg-white pl-2 pr-2.5 pt-px pb-[3px] text-xs font-medium text-[#414651]"
  return (
    <div data-flip={unit.id} className="tap-card glass rounded-lg border border-[#E9EAEB] p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="line-clamp-2 min-w-0 font-semibold leading-snug text-[#181D27]">
          {unit.unitBrand} {unit.unitModel}
        </p>
        <span className="shrink-0 whitespace-nowrap rounded border border-[#D5D7DA] px-2 py-0.5 text-xs font-medium text-[#414651]">
          {unit.plateNumber}
        </span>
      </div>
      <p className="mt-0.5 truncate text-xs text-[#717680]">{unit.invoiceNo && <span className="tabular-nums">{unit.invoiceNo} · </span>}{unit.ownerName}</p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className={pill}>
          <span className="h-1.5 w-1.5 translate-y-px rounded-full" style={{ backgroundColor: unit.overallStatus === "COMPLETED" ? "#17B26A" : "#F79009" }} />
          {unit.overallStatus === "COMPLETED" ? "Selesai" : "Proses"}
        </span>
        <span className={pill}>
          <span className="h-1.5 w-1.5 translate-y-px rounded-full" style={{ backgroundColor: PAY_DOT[unit.paymentStatus] }} />
          {PAYMENT_LABEL[unit.paymentStatus]}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {regional && (
          <div>
            <p className="text-xs text-[#717680]">Cabang</p>
            <p className="text-[#414651]">{regional}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-[#717680]">Tgl. Masuk</p>
          <p className="text-[#414651]">{format(new Date(unit.entryDate), "d MMM yyyy", { locale: id })}</p>
        </div>
        <div>
          <p className="text-xs text-[#717680]">Est. Keluar</p>
          <p className="text-[#414651]">{format(new Date(unit.estimatedExit), "d MMM yyyy", { locale: id })}</p>
        </div>
      </div>

      <button onClick={onPreview} className="mt-3 w-full text-left">
        <div className="mb-1.5 flex justify-between text-xs text-[#717680]">
          <span>Pengerjaan</span>
          <span className="font-medium text-[#414651] hover:underline">{done}/{total} selesai</span>
        </div>
        <div className="relative h-2 overflow-hidden rounded-full bg-[#E9EAEB]">
          <div className="bar-grow absolute inset-y-0 left-0 rounded-full bg-[#17B26A]" style={{ width: total ? `${(done / total) * 100}%` : "0%" }} />
        </div>
      </button>

      <div className="mt-3 flex items-center justify-between border-t border-[#E9EAEB] pt-3">
        <Link href={`/admin/units/${unit.id}/edit`} className="btn-gradient inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold text-white">
          Kelola
        </Link>
        <div className="-mr-2">
          <ActionMenu unit={unit} onDelete={onDelete} />
        </div>
      </div>
    </div>
  )
}

/** Status + jumlah task jadi satu: bar progres (hijau = selesai, oranye = proses) dan angka n/total. */
function Progress({ unit, onClick }: { unit: AdminUnit; onClick: () => void }) {
  const done = unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length
  const total = unit.tasks.length
  const complete = unit.overallStatus === "COMPLETED"
  return (
    <button onClick={onClick} title="Lihat daftar pengerjaan" className="group flex items-center gap-2 whitespace-nowrap">
      <span className="relative h-1.5 w-16 overflow-hidden rounded-full bg-[#E9EAEB]">
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: total ? `${(done / total) * 100}%` : "0%", backgroundColor: complete ? "#17B26A" : "#F79009" }} />
      </span>
      <span className="text-sm font-medium tabular-nums text-[#414651] group-hover:underline">{complete ? "Selesai" : `${done}/${total}`}</span>
    </button>
  )
}

const PAY_DOT: Record<PaymentStatus, string> = { UNPAID: "#F04438", PARTIAL: "#F79009", PAID: "#17B26A" }

function PayBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-[#717680]">
      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: PAY_DOT[status] }} />
      {PAYMENT_LABEL[status]}
    </span>
  )
}
