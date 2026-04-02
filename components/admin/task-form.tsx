"use client"

import { useRef, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createTaskAction, updateTaskAction } from "@/app/actions/tasks"
import { TaskSchema, type TaskInput } from "@/lib/validators/task"
import type { AdminTask } from "@/types"

interface TaskFormProps {
  unitId: string
  task?: AdminTask
  taskCount?: number
  onDone: () => void
}

export function TaskForm({ unitId, task, taskCount = 0, onDone }: TaskFormProps) {
  const [isPending, startTransition] = useTransition()
  const [isUploading, setIsUploading] = useState(false)
  const [isUploadingAfter, setIsUploadingAfter] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(task?.photoUrl ?? null)
  const [previewAfterUrl, setPreviewAfterUrl] = useState<string | null>(task?.photoAfterUrl ?? null)
  const [priceDisplay, setPriceDisplay] = useState<string>(
    task?.price != null ? task.price.toLocaleString("id-ID") : ""
  )
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileAfterInputRef = useRef<HTMLInputElement>(null)
  const isEdit = !!task

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<TaskInput>({
    resolver: zodResolver(TaskSchema),
    defaultValues: task
      ? {
          taskName: task.taskName,
          description: task.description ?? "",
          photoUrl: task.photoUrl ?? "",
          photoAfterUrl: task.photoAfterUrl ?? "",
          taskStatus: task.taskStatus,
          price: task.price != null ? String(task.price) : undefined,
        }
      : { taskStatus: "PENDING", description: "", photoUrl: "", photoAfterUrl: "", price: undefined },
  })

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) throw new Error("Upload gagal")

      const { url } = await res.json()
      setValue("photoUrl", url, { shouldValidate: true })
      setPreviewUrl(url)
    } catch {
      alert("Upload foto gagal. Coba lagi.")
    } finally {
      setIsUploading(false)
    }
  }

  async function handleFileAfterChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingAfter(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) throw new Error("Upload gagal")

      const { url } = await res.json()
      setValue("photoAfterUrl", url, { shouldValidate: true })
      setPreviewAfterUrl(url)
    } catch {
      alert("Upload foto gagal. Coba lagi.")
    } finally {
      setIsUploadingAfter(false)
    }
  }

  function onSubmit(data: TaskInput) {
    startTransition(async () => {
      const result = task
        ? await updateTaskAction(task.id, unitId, data)
        : await createTaskAction(unitId, data)

      if (!result.success) {
        alert(result.error)
        return
      }
      reset()
      setPreviewUrl(null)
      setPreviewAfterUrl(null)
      setPriceDisplay("")
      onDone()
    })
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-xl border border-[#E9EAEB] bg-white shadow-sm"
    >
      {/* Form header */}
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-[#181D27]">
            {isEdit ? "Edit Pengerjaan" : "Tambah Pengerjaan"}
          </h3>
          {!isEdit && (
            <span className="rounded-md border border-[#D5D7DA] bg-white px-2 py-0.5 text-xs font-medium text-[#414651] shadow-[0px_1px_2px_rgba(10,13,18,0.05)]">
              {taskCount} Pengerjaan
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2 text-sm font-semibold text-[#414651] shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-zinc-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending || isUploading}
            className="rounded-lg bg-[#171717] px-3.5 py-2 text-sm font-semibold text-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-[#2a2a2a] disabled:opacity-50"
          >
            {isPending
              ? "Menyimpan..."
              : isEdit
              ? "Simpan Perubahan"
              : "Tambah Pengerjaan"}
          </button>
        </div>
      </div>

      {/* Form fields */}
      <div className="space-y-5 border-t border-[#E9EAEB] p-6">
        {/* Row 1: Nama + Status */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">
              Nama Pengerjaan
            </label>
            <input
              {...register("taskName")}
              placeholder="Ganti Oli Mesin"
              className={inputClass}
            />
            {errors.taskName && (
              <p className="mt-1 text-xs text-red-500">{errors.taskName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">Status</label>
            <div className="relative">
              <select {...register("taskStatus")} className={inputClass}>
                <option value="PENDING">Dalam Proses</option>
                <option value="COMPLETED">Selesai</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]"
                width="16" height="16" viewBox="0 0 16 16" fill="none"
              >
                <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Row 2: Harga */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">
            Harga <span className="text-[#A4A7AE] font-normal">(opsional)</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#717680]">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={priceDisplay}
              onChange={(e) => {
                // Strip everything except digits
                const digits = e.target.value.replace(/\D/g, "")
                const formatted = digits ? Number(digits).toLocaleString("id-ID") : ""
                setPriceDisplay(formatted)
                setValue("price", digits || undefined, { shouldValidate: true })
              }}
              className={`${inputClass} pl-10`}
            />
            {/* Hidden field for RHF registration */}
            <input type="hidden" {...register("price")} />
          </div>
        </div>

        {/* Row 3: Deskripsi */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">Deskripsi</label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Detail pengerjaan..."
            className={inputClass}
          />
        </div>

        {/* Row 3: Upload Foto */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">Foto Pengerjaan</label>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Hidden photoUrl for form state */}
          <input type="hidden" {...register("photoUrl")} />

          {/* Upload button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm font-medium text-[#414651] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] hover:bg-zinc-50 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-[#717680]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Mengupload...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="#414651" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {previewUrl ? "Ganti Foto" : "Upload Foto"}
              </>
            )}
          </button>

          {/* Preview */}
          {previewUrl && (
            <div className="mt-3 overflow-hidden rounded-lg border border-[#E9EAEB]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Preview foto pengerjaan"
                className="max-h-48 w-full object-contain"
              />
            </div>
          )}

          {errors.photoUrl && (
            <p className="mt-1 text-xs text-red-500">{errors.photoUrl.message}</p>
          )}
        </div>

        {/* Row 5: Upload Foto After */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">
            Foto After <span className="text-[#A4A7AE] font-normal">(opsional)</span>
          </label>

          <input
            ref={fileAfterInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileAfterChange}
          />

          <input type="hidden" {...register("photoAfterUrl")} />

          <button
            type="button"
            onClick={() => fileAfterInputRef.current?.click()}
            disabled={isUploadingAfter}
            className="flex items-center gap-2 rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm font-medium text-[#414651] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] hover:bg-zinc-50 disabled:opacity-50"
          >
            {isUploadingAfter ? (
              <>
                <svg className="animate-spin h-4 w-4 text-[#717680]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Mengupload...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="#414651" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {previewAfterUrl ? "Ganti Foto After" : "Upload Foto After"}
              </>
            )}
          </button>

          {previewAfterUrl && (
            <div className="mt-3 overflow-hidden rounded-lg border border-[#ABEFC6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewAfterUrl}
                alt="Preview foto after"
                className="max-h-48 w-full object-contain"
              />
            </div>
          )}

          {errors.photoAfterUrl && (
            <p className="mt-1 text-xs text-red-500">{errors.photoAfterUrl.message}</p>
          )}
        </div>
      </div>
    </form>
  )
}

const inputClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-base text-[#181D27] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
