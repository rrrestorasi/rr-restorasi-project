"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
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
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isUploading, setIsUploading] = useState(false)
  const [isUploadingAfter, setIsUploadingAfter] = useState(false)
  const [isDraggingBefore, setIsDraggingBefore] = useState(false)
  const [isDraggingAfter, setIsDraggingAfter] = useState(false)

  async function uploadFile(file: File, type: "before" | "after") {
    const setLoading = type === "before" ? setIsUploading : setIsUploadingAfter
    const label = type === "before" ? "before" : "after"
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`${res.status}: ${text}`)
      }
      const { url } = await res.json()
      if (type === "before") {
        setValue("photoUrl", url, { shouldValidate: true })
        setPreviewUrl(url)
      } else {
        setValue("photoAfterUrl", url, { shouldValidate: true })
        setPreviewAfterUrl(url)
      }
    } catch (e) {
      alert(`Upload foto ${label} gagal: ` + (e instanceof Error ? e.message : String(e)))
    } finally {
      setLoading(false)
    }
  }
  const [previewUrl, setPreviewUrl] = useState<string | null>(task?.photoUrl ?? null)
  const [previewAfterUrl, setPreviewAfterUrl] = useState<string | null>(task?.photoAfterUrl ?? null)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [priceDisplay, setPriceDisplay] = useState<string>(
    task?.price != null ? task.price.toLocaleString("id-ID") : ""
  )
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileAfterInputRef = useRef<HTMLInputElement>(null)
  const isEdit = !!task

  // For edit tasks that have no photo yet (legacy), skip validation so admin isn't blocked
  const isLegacyEdit = isEdit && !task?.photoUrl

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
          skipPhotoValidation: isLegacyEdit,
        }
      : { taskStatus: "PENDING", description: "", photoUrl: "", photoAfterUrl: "", price: undefined, skipPhotoValidation: false },
  })

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file, "before")
  }

  function handleFileAfterChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file, "after")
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
      router.refresh()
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
              placeholder="Masukkan Nama Pengerjaan"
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
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">Harga</label>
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

        {/* Row 4: Upload Foto Before */}
        <div>
          <div className="mb-1.5">
            <label className="text-sm font-medium text-[#414651]">Foto Before</label>
          </div>

          <input ref={fileInputRef} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={handleFileChange} />
          <input type="hidden" {...register("photoUrl")} />

          {previewUrl ? (
            <div className="space-y-2">
              <button type="button" onClick={() => setLightboxUrl(previewUrl)} className="w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#E9EAEB]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl!} alt="Preview foto before" className="max-h-48 w-full object-contain" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center gap-2 text-xs font-medium text-[#717680] hover:text-[#414651] disabled:opacity-50"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Ganti Foto
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDraggingBefore(true) }}
              onDragLeave={() => setIsDraggingBefore(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDraggingBefore(false)
                const file = e.dataTransfer.files?.[0]
                if (file) uploadFile(file, "before")
              }}
              className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
                errors.photoUrl ? "border-red-300 bg-red-50" : isDraggingBefore ? "border-[#414651] bg-zinc-50" : "border-[#D5D7DA] hover:border-[#A4A7AE] hover:bg-zinc-50"
              }`}
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-[#717680]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span className="text-sm text-[#717680]">Mengupload...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
                    <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="#A4A7AE" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-sm text-[#717680]">Klik atau drag & drop foto before</span>
                </>
              )}
            </div>
          )}

          {errors.photoUrl && (
            <p className="mt-1 text-xs text-red-500">{errors.photoUrl.message}</p>
          )}
        </div>

        {/* Row 5: Upload Foto After — wajib jika status Selesai */}
        <div>
          <div className="mb-1.5">
            <label className="text-sm font-medium text-[#414651]">Foto After</label>
          </div>

          <input ref={fileAfterInputRef} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={handleFileAfterChange} />
          <input type="hidden" {...register("photoAfterUrl")} />

          {previewAfterUrl ? (
            <div className="space-y-2">
              <button type="button" onClick={() => setLightboxUrl(previewAfterUrl)} className="w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#ABEFC6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewAfterUrl} alt="Preview foto after" className="max-h-48 w-full object-contain" />
              </button>
              <button
                type="button"
                onClick={() => fileAfterInputRef.current?.click()}
                disabled={isUploadingAfter}
                className="flex items-center gap-2 text-xs font-medium text-[#717680] hover:text-[#414651] disabled:opacity-50"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Ganti Foto After
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileAfterInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDraggingAfter(true) }}
              onDragLeave={() => setIsDraggingAfter(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDraggingAfter(false)
                const file = e.dataTransfer.files?.[0]
                if (file) uploadFile(file, "after")
              }}
              className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
                errors.photoAfterUrl ? "border-red-300 bg-red-50" : isDraggingAfter ? "border-[#414651] bg-zinc-50" : "border-[#D5D7DA] hover:border-[#A4A7AE] hover:bg-zinc-50"
              }`}
            >
              {isUploadingAfter ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-[#717680]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span className="text-sm text-[#717680]">Mengupload...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
                    <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="#A4A7AE" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-sm text-[#717680]">Klik atau drag & drop foto after</span>
                </>
              )}
            </div>
          )}

          {errors.photoAfterUrl && (
            <p className="mt-1 text-xs text-red-500">{errors.photoAfterUrl.message}</p>
          )}
        </div>
      </div>
      {lightboxUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setLightboxUrl(null)}>
          <div className="relative max-h-full max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setLightboxUrl(null)} className="absolute -top-10 right-0 text-white/70 hover:text-white">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxUrl} alt="Preview" className="max-h-[85vh] w-full object-contain rounded-xl" />
          </div>
        </div>
      )}
    </form>
  )
}

const inputClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-base text-[#181D27] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
