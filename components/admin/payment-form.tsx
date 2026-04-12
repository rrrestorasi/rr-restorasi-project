"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { updatePaymentAction } from "@/app/actions/tasks"
import type { AdminUnit, PaymentStatus, PaymentMethod, AdjustmentType } from "@/types"

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Belum Dibayar",
  PARTIAL: "Dibayar Sebagian",
  PAID: "Lunas",
}

const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  UNPAID: "bg-red-50 border-red-200 text-red-700",
  PARTIAL: "bg-yellow-50 border-yellow-200 text-yellow-700",
  PAID: "bg-green-50 border-green-200 text-green-700",
}

function formatRp(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)
}

type AdjustmentRow = {
  id: string
  label: string
  type: AdjustmentType
  valueRaw: string
}

interface PaymentFormProps {
  unit: AdminUnit
  onBack?: () => void
  stepperMode?: boolean
}

export function PaymentForm({ unit, onBack, stepperMode }: PaymentFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showToast, setShowToast] = useState(false)

  const subtotal = unit.tasks.reduce((sum, t) => sum + (t.price ?? 0), 0)

  const [method, setMethod] = useState<PaymentMethod>(unit.paymentMethod ?? "CASH")

  const [adjustments, setAdjustments] = useState<AdjustmentRow[]>(() =>
    unit.adjustments.map((a) => ({
      id: a.id,
      label: a.label,
      type: a.type,
      valueRaw: String(a.value),
    }))
  )

  const [paidRaw, setPaidRaw] = useState<string>(unit.paidAmount > 0 ? String(unit.paidAmount) : "")
  const [paidDisplay, setPaidDisplay] = useState<string>(
    unit.paidAmount > 0 ? unit.paidAmount.toLocaleString("id-ID") : ""
  )

  function setPaid(digits: string) {
    setPaidRaw(digits)
    setPaidDisplay(digits ? Number(digits).toLocaleString("id-ID") : "")
  }

  function addAdjustment() {
    setAdjustments((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: "", type: "DEDUCT", valueRaw: "" },
    ])
  }

  function removeAdjustment(id: string) {
    setAdjustments((prev) => prev.filter((a) => a.id !== id))
  }

  function updateAdjustmentField<K extends keyof AdjustmentRow>(
    id: string,
    field: K,
    value: AdjustmentRow[K]
  ) {
    setAdjustments((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)))
  }

  const adjustmentsNet = adjustments.reduce((sum, a) => {
    const v = parseInt(a.valueRaw || "0", 10) || 0
    return a.type === "ADD" ? sum + v : sum - v
  }, 0)

  const totalPrice = Math.max(0, subtotal + adjustmentsNet)
  const paid = parseInt(paidRaw || "0", 10) || 0
  const remaining = totalPrice - paid
  const derivedStatus: PaymentStatus =
    paid === 0 ? "UNPAID" : paid >= totalPrice ? "PAID" : "PARTIAL"

  function handleSave() {
    startTransition(async () => {
      const result = await updatePaymentAction(unit.id, {
        paymentMethod: method,
        paidAmount: paid,
        adjustments: adjustments
          .filter((a) => a.label.trim() && parseInt(a.valueRaw || "0", 10) > 0)
          .map((a, i) => ({
            label: a.label.trim(),
            type: a.type,
            value: parseInt(a.valueRaw || "0", 10),
            order: i,
          })),
      })
      if (!result.success) {
        alert(result.error)
        return
      }
      if (stepperMode) {
        setShowToast(true)
        setTimeout(() => router.push("/admin/units"), 1800)
      } else {
        router.refresh()
      }
    })
  }

  const inputClass =
    "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-base text-[#181D27] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#E9EAEB] bg-white shadow-sm">
        {/* Header */}
        <div className="px-6 py-4">
          <h2 className="text-base font-semibold text-[#181D27]">Pembayaran</h2>
        </div>

        <div className="space-y-6 border-t border-[#E9EAEB] p-6">
          {/* Ringkasan harga per task */}
          {unit.tasks.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#414651]">Rincian Harga</p>
              <div className="space-y-2 rounded-xl border border-[#E9EAEB] p-4">
                {unit.tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between text-sm">
                    <span className="text-[#535862]">{task.taskName}</span>
                    <span className="font-medium text-[#181D27]">
                      {task.price != null ? formatRp(task.price) : <span className="text-[#A4A7AE]">—</span>}
                    </span>
                  </div>
                ))}
                <div className="mt-3 flex items-center justify-between border-t border-[#E9EAEB] pt-3 text-sm">
                  <span className="text-[#535862]">Subtotal</span>
                  <span className="font-medium text-[#181D27]">{formatRp(subtotal)}</span>
                </div>

                {/* Live adjustment preview */}
                {adjustments.map((a) => {
                  const v = parseInt(a.valueRaw || "0", 10) || 0
                  if (!a.label && v === 0) return null
                  return (
                    <div key={a.id} className="flex items-center justify-between text-sm">
                      <span className="text-[#535862]">{a.label || "—"}</span>
                      <span className={`font-medium ${a.type === "ADD" ? "text-[#067647]" : "text-red-500"}`}>
                        {a.type === "ADD" ? "+" : "−"} {formatRp(v)}
                      </span>
                    </div>
                  )
                })}

                <div className="flex items-center justify-between border-t border-[#E9EAEB] pt-3 text-sm font-semibold">
                  <span className="text-[#181D27]">Total</span>
                  <span className="text-[#181D27]">{formatRp(totalPrice)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Adjustments (biaya/diskon bebas) */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-[#414651]">Penyesuaian Harga</p>
              <button
                type="button"
                onClick={addAdjustment}
                className="flex items-center gap-1.5 rounded-lg border border-[#D5D7DA] px-2.5 py-1 text-xs font-medium text-[#414651] hover:bg-zinc-50"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Tambah
              </button>
            </div>

            {adjustments.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#D5D7DA] py-4 text-center text-sm text-[#A4A7AE]">
                Belum ada penyesuaian — klik Tambah untuk menambahkan biaya atau diskon
              </p>
            ) : (
              <div className="divide-y divide-[#E9EAEB] rounded-xl border border-[#E9EAEB]">
                {adjustments.map((a) => (
                  <div key={a.id} className="p-3">
                    {/* Row 1: type toggle + delete */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex overflow-hidden rounded-lg border border-[#D5D7DA]">
                        <button
                          type="button"
                          onClick={() => updateAdjustmentField(a.id, "type", "ADD")}
                          className={`px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            a.type === "ADD"
                              ? "bg-[#ECFDF3] text-[#067647]"
                              : "bg-white text-[#A4A7AE] hover:bg-zinc-50"
                          }`}
                        >
                          + Tambah
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAdjustmentField(a.id, "type", "DEDUCT")}
                          className={`border-l border-[#D5D7DA] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            a.type === "DEDUCT"
                              ? "bg-red-50 text-red-600"
                              : "bg-white text-[#A4A7AE] hover:bg-zinc-50"
                          }`}
                        >
                          − Kurang
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAdjustment(a.id)}
                        className="shrink-0 rounded-lg p-1.5 text-[#A4A7AE] hover:bg-red-50 hover:text-red-500"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                    {/* Row 2: label/deskripsi */}
                    <input
                      type="text"
                      placeholder="Nama (mis. Diskon, Ongkos Kirim)"
                      value={a.label}
                      onChange={(e) => updateAdjustmentField(a.id, "label", e.target.value)}
                      className="mt-2 w-full rounded-lg border border-[#D5D7DA] bg-white px-3 py-1.5 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
                    />
                    {/* Row 3: harga */}
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#717680]">Rp</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={a.valueRaw ? Number(a.valueRaw).toLocaleString("id-ID") : ""}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "")
                          updateAdjustmentField(a.id, "valueRaw", digits)
                        }}
                        className="w-full rounded-lg border border-[#D5D7DA] bg-white py-1.5 pl-9 pr-3 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Metode pembayaran */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">Metode Pembayaran</label>
            <div className="relative">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className={inputClass}
              >
                <option value="CASH">Tunai (Cash)</option>
                <option value="BANK_TRANSFER">Transfer Bank</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]"
                width="16" height="16" viewBox="0 0 16 16" fill="none"
              >
                <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Jumlah dibayar */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">Jumlah Dibayar</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#717680]">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={paidDisplay}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "")
                  setPaid(digits)
                }}
                className={`${inputClass} pl-10`}
              />
            </div>
            {subtotal > 0 && (
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPaid(String(Math.round(totalPrice / 2)))}
                  className="rounded-md border border-[#D5D7DA] px-2.5 py-1 text-xs font-medium text-[#414651] hover:bg-zinc-50"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => setPaid(String(totalPrice))}
                  className="rounded-md border border-[#D5D7DA] px-2.5 py-1 text-xs font-medium text-[#414651] hover:bg-zinc-50"
                >
                  Lunas
                </button>
              </div>
            )}
          </div>

          {/* Status pembayaran (derived) */}
          <div className="rounded-xl border p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#717680]">Status Pembayaran</p>
              <span className={`mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PAYMENT_STATUS_STYLE[derivedStatus]}`}>
                {PAYMENT_STATUS_LABEL[derivedStatus]}
              </span>
            </div>
            {totalPrice > 0 && remaining > 0 && paid > 0 && (
              <div className="text-right">
                <p className="text-xs font-medium text-[#717680]">Sisa</p>
                <p className="text-sm font-semibold text-red-600">{formatRp(remaining)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E9EAEB] px-6 py-4">
          {onBack && (
            <button
              onClick={onBack}
              className="rounded-lg border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] shadow-xs hover:bg-zinc-50"
            >
              Kembali
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={isPending}
            className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-[#2a2a2a] disabled:opacity-50"
          >
            {isPending ? "Menyimpan..." : stepperMode ? "Selesai" : "Simpan"}
          </button>
        </div>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-xl bg-[#181D27] px-5 py-3 text-sm text-white shadow-lg">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17B26A]">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>Unit berhasil disimpan — kembali ke daftar...</span>
          </div>
        </div>
      )}
    </div>
  )
}
