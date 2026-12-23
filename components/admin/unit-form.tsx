"use client"

import { useState, useTransition } from "react"
import { DataGuideModal } from "@/components/admin/data-guide-modal"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { createUnitAction, updateUnitAction } from "@/app/actions/units"
import { UnitSchema } from "@/lib/validators/unit"
import { format } from "date-fns"
import type { AdminUnit } from "@/types"

export type UnitFormValues = {
  ownerName: string
  phone: string
  plateNumber: string
  unitBrand: string
  unitModel: string
  regional: "JKT" | "SBY" | "BALI"
  entryDate: string
  estimatedExit: string
}

interface UnitFormProps {
  unit?: AdminUnit
  isSuperAdmin: boolean
  defaultRegional?: string
  stepperMode?: boolean
  onSuccess?: () => void
  /** Prefill for a new unit, e.g. from a Tanda Terima. */
  initial?: Partial<UnitFormValues>
  receiptId?: string
}

const REGIONALS = [
  { value: "JKT", label: "Jakarta" },
  { value: "SBY", label: "Surabaya" },
  { value: "BALI", label: "Bali" },
]

function toDateInputValue(date: Date | string): string {
  return format(new Date(date), "yyyy-MM-dd")
}

export function UnitForm({ unit, isSuperAdmin, defaultRegional, stepperMode, onSuccess, initial, receiptId }: UnitFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const isEdit = !!unit

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UnitFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(UnitSchema) as any,
    defaultValues: unit
      ? {
          ownerName: unit.ownerName,
          phone: unit.phone,
          plateNumber: unit.plateNumber,
          unitBrand: unit.unitBrand,
          unitModel: unit.unitModel,
          regional: unit.regional,
          entryDate: toDateInputValue(unit.entryDate),
          estimatedExit: toDateInputValue(unit.estimatedExit),
        }
      : {
          regional: (defaultRegional as "JKT" | "SBY" | "BALI") ?? "JKT",
          entryDate: toDateInputValue(new Date()),
          estimatedExit: "",
          ...initial,
        },
  })

  function onSubmit(data: UnitFormValues) {
    startTransition(async () => {
      if (isEdit) {
        const result = await updateUnitAction(unit.id, data)
        if (!result.success) { alert(result.error); return }
        onSuccess?.()
      } else {
        const result = await createUnitAction(data, receiptId)
        if (!result.success) { alert(result.error); return }
        router.push(`/admin/units/${result.data.id}/edit?tab=pengerjaan&new=true`)
      }
    })
  }

  function handleCancel() {
    if (stepperMode && !isEdit) {
      setShowCancelConfirm(true)
    } else {
      router.back()
    }
  }

  const submitLabel = isPending
    ? "Menyimpan..."
    : !isEdit && !stepperMode
    ? "Tambah Unit"
    : "Berikutnya"

  return (
    <>
      {/* Cancel confirmation modal */}
      {showCancelConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => setShowCancelConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-white/70 glass-strong p-6 "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#181D27]">Batalkan Penambahan Unit?</h2>
            <p className="mt-1 text-sm text-[#535862]">
              Data yang sudah Anda isi akan hilang dan unit tidak akan tersimpan.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => router.push("/admin/units")}
                className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Ya, Batalkan
              </button>
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 rounded-lg border border-[#D5D7DA] py-2 text-sm text-[#414651] hover:bg-zinc-50"
              >
                Lanjutkan Isi
              </button>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="overflow-hidden rounded-lg border border-[#E9EAEB] glass "
      >
        <div className="space-y-8 p-6">
          {/* Section: Data Pemilik */}
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-[#181D27]">Data Pemilik</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nama Pemilik" error={errors.ownerName?.message}>
                <input {...register("ownerName")} placeholder="Budi Santoso" className={inputClass} />
              </Field>
              <Field label="Nomor HP" error={errors.phone?.message}>
                <input {...register("phone")} placeholder="08xxxxxxxxx" className={inputClass} />
              </Field>
              <Field label="Nomor Polisi" error={errors.plateNumber?.message}>
                <input {...register("plateNumber")} placeholder="B 1234 ABC" className={inputClass} />
              </Field>
            </div>
          </div>

          {/* Section: Data Kendaraan */}
          <div className="space-y-5">
            <div className="flex w-full items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#181D27]">Data Kendaraan</h2>
              <DataGuideModal />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Merk" error={errors.unitBrand?.message}>
                <input {...register("unitBrand")} placeholder="Toyota" className={inputClass} />
              </Field>
              <Field label="Model" error={errors.unitModel?.message}>
                <input {...register("unitModel")} placeholder="Avanza" className={inputClass} />
              </Field>
              <Field label="Regional" error={errors.regional?.message}>
                <div className="relative">
                  <select {...register("regional")} disabled={!isSuperAdmin} className={inputClass}>
                    {REGIONALS.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]"
                    width="16" height="16" viewBox="0 0 16 16" fill="none"
                  >
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </Field>
              <div className="col-span-full grid grid-cols-2 gap-3 sm:gap-5">
                <Field label="Tanggal Masuk" error={errors.entryDate?.message}>
                  <input type="date" {...register("entryDate")} className={inputClass} />
                </Field>
                <Field label="Est. Keluar" error={errors.estimatedExit?.message}>
                  <input type="date" {...register("estimatedExit")} className={inputClass} />
                </Field>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#E9EAEB] px-6 py-4">
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-full border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full btn-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitLabel}
            </button>
          </div>
        </div>
      </form>
    </>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#414651]">{label}</label>
      {children}
      {error && <p role="alert" className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

const inputClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10 disabled:bg-zinc-50 disabled:text-[#A4A7AE]"
