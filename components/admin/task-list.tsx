"use client"

import { EmptyState } from "@/components/admin/empty-state"
import { Wrench } from "lucide-react"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteTaskAction, markTaskCompleteAction } from "@/app/actions/tasks"
import { burst, celebrate } from "@/components/admin/motion"
import { TaskStatusToggle } from "@/components/admin/task-status-toggle"
import { TaskForm } from "@/components/admin/task-form"
import { toEmbeddableUrl } from "@/lib/utils/gdrive"
import type { AdminTask } from "@/types"

interface TaskListProps {
  tasks: AdminTask[]
  unitId: string

  stepperMode?: boolean
  onStepperBack?: () => void
  onStepperNext?: () => void
}

export function TaskList({ tasks, unitId, stepperMode, onStepperBack, onStepperNext }: TaskListProps) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [previewTask, setPreviewTask] = useState<AdminTask | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showDoneConfirm, setShowDoneConfirm] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Foto after state
  const [completeTaskId, setCompleteTaskId] = useState<string | null>(null)
  const [photoAfterUrl, setPhotoAfterUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  function handleDoneConfirm() {
    setShowDoneConfirm(false)
    setShowToast(true)
    setTimeout(() => router.push("/admin/units"), 1800)
  }

  function handleDelete(taskId: string, taskName: string) {
    if (!confirm(`Hapus pengerjaan "${taskName}"?`)) return
    setDeletingId(taskId)
    startTransition(async () => {
      const result = await deleteTaskAction(taskId, unitId)
      setDeletingId(null)
      if (!result.success) {
        alert(result.error)
        return
      }
      router.refresh()
    })
  }

  function handleRequestComplete(taskId: string) {
    setCompleteTaskId(taskId)
    setPhotoAfterUrl(null)
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`${res.status}: ${text}`)
      }
      const { url } = await res.json()
      setPhotoAfterUrl(url)
    } catch (e) {
      alert("Upload foto gagal: " + (e instanceof Error ? e.message : String(e)))
    } finally {
      setIsUploading(false)
    }
  }

  async function handleConfirmComplete() {
    if (!completeTaskId) return
    const origin = document.activeElement
    setIsConfirming(true)
    const result = await markTaskCompleteAction(completeTaskId, unitId, photoAfterUrl)
    setIsConfirming(false)
    if (!result.success) {
      alert(result.error)
      return
    }
    // Peak-end: pengerjaan terakhir selesai → perayaan besar, selain itu konfeti kecil
    if (tasks.every((t) => t.id === completeTaskId || t.taskStatus === "COMPLETED"))
      celebrate({ title: "Semua pengerjaan selesai!", sub: `${tasks.length} pengerjaan beres` })
    else burst(origin)
    setCompleteTaskId(null)
    setPhotoAfterUrl(null)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* Card container */}
      <div className="overflow-hidden rounded-lg border border-[#E9EAEB] glass ">
        {/* Card header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-base font-semibold text-[#181D27]">Daftar Pengerjaan</h2>
            <span className="mt-0.5 block text-xs font-medium text-[#717680]">
              {tasks.length} Pengerjaan
            </span>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-full btn-gradient px-3.5 py-2 text-sm font-semibold text-white"
            >
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                <path d="M10 4v12M4 10h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Tambah
            </button>
          )}
        </div>

        {/* Empty state */}
        {tasks.length === 0 && !showForm && (
          <div className="border-t border-[#E9EAEB]">
            <EmptyState icon={Wrench} title="Belum ada pengerjaan" hint="Klik “+ Tambah” untuk menambahkan" className="py-12" />
          </div>
        )}

        {/* Sub-cards area */}
        {(showForm || tasks.length > 0) && (
          <div className="space-y-3 border-t border-[#E9EAEB] p-3 sm:p-4">
            {/* Add form */}
            {showForm && (
              <TaskForm
                unitId={unitId}
                taskCount={tasks.length}
                onDone={() => setShowForm(false)}
              />
            )}

            {/* Section title above existing tasks — only shown when form is also open */}
            {showForm && tasks.length > 0 && (
              <p className="text-sm font-semibold text-[#414651]">Pengerjaan yang sudah ditambahkan</p>
            )}

            {/* Task items */}
            {tasks.map((task) => {
              const isCompleted = task.taskStatus === "COMPLETED"

              if (editingTaskId === task.id) {
                return (
                  <TaskForm
                    key={task.id}
                    unitId={unitId}
                    task={task}
                    onDone={() => setEditingTaskId(null)}
                  />
                )
              }

              return (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#E9EAEB] bg-white/60 p-3.5"
                >
                  {/* Row 1: status badge + action icons */}
                  <div className="flex items-center justify-between gap-2">
                    <TaskStatusToggle
                      taskId={task.id}
                      unitId={unitId}
                      status={task.taskStatus}
                      onRequestComplete={handleRequestComplete}
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => { setShowForm(false); setEditingTaskId(task.id) }}
                        className="rounded-lg p-1.5 text-[#A4A7AE] hover:bg-[#F6F6F6] hover:text-[#414651]"
                        title="Edit"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(task.id, task.taskName)}
                        disabled={deletingId === task.id && isPending}
                        className="rounded-lg p-1.5 text-[#A4A7AE] hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                        title="Hapus"
                      >
                        {deletingId === task.id && isPending ? (
                          <span className="text-xs">...</span>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Row 2: task name, description, foto indicators — clickable */}
                  <button
                    onClick={() => setPreviewTask(task)}
                    className="mt-2 w-full text-left"
                  >
                    <p className={`text-sm font-medium ${isCompleted ? "text-[#A4A7AE] line-through" : "text-[#181D27]"}`}>
                      {task.taskName}
                    </p>
                    {task.description && (
                      <p className="mt-0.5 truncate text-xs text-[#717680]">{task.description}</p>
                    )}
                    <div className="mt-1.5 flex gap-2">
                      {task.photoUrl && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#717680]">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                          </svg>
                          Foto Before
                        </span>
                      )}
                      {task.photoAfterUrl && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#17B26A]">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                          </svg>
                          Foto After
                        </span>
                      )}
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Stepper footer */}
        {stepperMode && !showForm && !editingTaskId && (
          <div className="flex items-center justify-end gap-3 border-t border-[#E9EAEB] px-4 py-3 sm:px-6">
            <button
              onClick={onStepperBack}
              className="rounded-full border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50"
            >
              Kembali
            </button>
            <button
              onClick={onStepperNext}
              disabled={tasks.length === 0}
              className="rounded-full btn-gradient px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Lanjut
            </button>
          </div>
        )}
      </div>

      {/* Foto After modal */}
      {completeTaskId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => { setCompleteTaskId(null); setPhotoAfterUrl(null) }}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-white/70 glass-strong p-6 "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#181D27]">Tandai Selesai</h2>
            <p className="mt-1 text-sm text-[#535862]">
              Upload foto hasil pengerjaan sebelum menandai selesai.
            </p>

            {/* Upload area */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-2">
                <label className="text-sm font-medium text-[#414651]">Foto After</label>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">Wajib</span>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
                id="foto-after-input"
              />
              {photoAfterUrl && !isUploading ? (
                <div className="space-y-2">
                  <div className="overflow-hidden rounded-lg border border-[#ABEFC6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoAfterUrl} alt="Foto after" className="max-h-40 w-full object-contain" />
                  </div>
                  <label htmlFor="foto-after-input" className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#717680] hover:text-[#414651]">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                      <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Ganti Foto
                  </label>
                </div>
              ) : (
                <label
                  htmlFor="foto-after-input"
                  className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-[#ABEFC6] px-4 py-5 text-center hover:bg-green-50"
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
                        <path d="M2.667 10.667v1.666A1.667 1.667 0 004.333 14h7.334a1.667 1.667 0 001.666-1.667v-1.666M8 2v7.333M5.333 4.667L8 2l2.667 2.667" stroke="#17B26A" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-sm text-[#717680]">Klik untuk upload foto after</span>
                    </>
                  )}
                </label>
              )}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={handleConfirmComplete}
                disabled={isUploading || isConfirming || !photoAfterUrl}
                className="flex-1 rounded-full btn-gradient py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {isConfirming ? "Menyimpan..." : "Konfirmasi Selesai"}
              </button>
              <button
                onClick={() => { setCompleteTaskId(null); setPhotoAfterUrl(null) }}
                disabled={isConfirming}
                className="flex-1 rounded-lg border border-[#D5D7DA] py-2 text-sm text-[#414651] hover:bg-zinc-50 disabled:opacity-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Done confirmation modal */}
      {showDoneConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => setShowDoneConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-white/70 glass-strong p-6 "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-[#181D27]">Konfirmasi Selesai</h2>
            <p className="mt-1 text-sm text-[#535862]">
              Pastikan semua daftar pengerjaan sudah lengkap. Apakah Anda yakin ingin menyelesaikan proses ini?
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={handleDoneConfirm}
                className="flex-1 rounded-full btn-gradient py-2 text-sm font-semibold text-white"
              >
                Ya, Selesai
              </button>
              <button
                onClick={() => setShowDoneConfirm(false)}
                className="flex-1 rounded-lg border border-[#D5D7DA] py-2 text-sm text-[#414651] hover:bg-zinc-50"
              >
                Kembali
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-3 rounded-lg bg-[#181D27] px-5 py-3 text-sm text-white ">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#17B26A]">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>Unit berhasil disimpan — kembali ke daftar...</span>
          </div>
        </div>
      )}

      {/* Task preview modal */}
      {previewTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => setPreviewTask(null)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-white/70 glass-strong p-6 "
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  previewTask.taskStatus === "COMPLETED"
                    ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]"
                    : "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]"
                }`}>
                  {previewTask.taskStatus === "COMPLETED" ? "Selesai" : "Dalam Proses"}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[#181D27]">
                  {previewTask.taskName}
                </h3>
              </div>
              <button
                onClick={() => setPreviewTask(null)}
                className="shrink-0 rounded-lg p-1.5 text-[#A4A7AE] hover:bg-[#F6F6F6]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Description */}
            {previewTask.description && (
              <p className="mt-3 text-sm text-[#535862]">{previewTask.description}</p>
            )}

            {/* Foto Before */}
            {previewTask.photoUrl && (
              previewTask.photoUrl.includes("res.cloudinary.com") ? (
                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#A4A7AE]">Foto Before</p>
                  <button onClick={() => setLightboxUrl(previewTask.photoUrl!)} className="w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#E9EAEB]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewTask.photoUrl} alt="Foto before" className="max-h-52 w-full object-contain" />
                  </button>
                </div>
              ) : (() => {
                const src = toEmbeddableUrl(previewTask.photoUrl)
                return src ? (
                  <div className="mt-4">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#A4A7AE]">Foto Before</p>
                    <div className="overflow-hidden rounded-lg border border-[#E9EAEB]">
                      <iframe src={src} title="Foto before" className="w-full" style={{ height: 220, border: "none" }} allowFullScreen />
                    </div>
                  </div>
                ) : null
              })()
            )}

            {/* Foto After */}
            {previewTask.photoAfterUrl && (
              previewTask.photoAfterUrl.includes("res.cloudinary.com") ? (
                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#17B26A]">Foto After</p>
                  <button onClick={() => setLightboxUrl(previewTask.photoAfterUrl!)} className="w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#E9EAEB]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewTask.photoAfterUrl} alt="Foto after" className="max-h-52 w-full object-contain" />
                  </button>
                </div>
              ) : (() => {
                const src = toEmbeddableUrl(previewTask.photoAfterUrl)
                return src ? (
                  <div className="mt-4">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#17B26A]">Foto After</p>
                    <div className="overflow-hidden rounded-lg border border-[#E9EAEB]">
                      <iframe src={src} title="Foto after" className="w-full" style={{ height: 220, border: "none" }} allowFullScreen />
                    </div>
                  </div>
                ) : null
              })()
            )}

            {!previewTask.description && !previewTask.photoUrl && !previewTask.photoAfterUrl && (
              <p className="mt-3 text-sm text-[#717680]">Tidak ada deskripsi atau foto.</p>
            )}

            {/* Actions */}
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setPreviewTask(null)}
                className="w-full rounded-lg border border-[#D5D7DA] py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="relative max-h-full max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setLightboxUrl(null)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxUrl} alt="Preview" className="max-h-[85vh] w-full object-contain rounded-lg" />
          </div>
        </div>
      )}
    </div>
  )
}
