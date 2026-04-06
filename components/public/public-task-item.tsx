"use client"

import { useState } from "react"
import { toEmbeddableUrl } from "@/lib/utils/gdrive"
import type { PublicTask } from "@/types"

// Down chevron (collapsed). Flip with scaleY(-1) when expanded.
const ChevronIcon = ({ flipped }: { flipped: boolean }) => (
  <svg
    width="16"
    height="9"
    viewBox="0 0 16 9"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ transform: flipped ? "scaleY(-1)" : undefined, flexShrink: 0 }}
    aria-hidden="true"
  >
    <path d="M7.99824 4.87354L0 0L7.99824 9L16 0L7.99824 4.87354Z" fill="white" />
  </svg>
)

function PhotoLightbox({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div className="relative max-h-full max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={title} className="max-h-[85vh] w-full object-contain rounded-xl" />
      </div>
    </div>
  )
}

function PhotoDisplay({ url, title }: { url: string; title: string }) {
  const [lightbox, setLightbox] = useState(false)
  const isCloudinary = url.includes("res.cloudinary.com")

  if (isCloudinary) {
    return (
      <>
        <button
          onClick={() => setLightbox(true)}
          className="w-full cursor-zoom-in"
          title="Klik untuk perbesar"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={title} className="w-full rounded-xl object-contain" style={{ maxHeight: 307 }} />
        </button>
        {lightbox && <PhotoLightbox url={url} title={title} onClose={() => setLightbox(false)} />}
      </>
    )
  }

  const embedUrl = toEmbeddableUrl(url)
  return (
    <iframe
      src={embedUrl ?? url}
      title={title}
      className="w-full"
      style={{ height: 307, border: "none", display: "block" }}
      allowFullScreen
    />
  )
}

export function PublicTaskItem({ task }: { task: PublicTask }) {
  const [expanded, setExpanded] = useState(false)
  const isCompleted = task.taskStatus === "COMPLETED"

  const badge = (
    <span
      className="shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium"
      aria-label={`Status: ${isCompleted ? "Selesai" : "Dalam Proses"}`}
      style={
        isCompleted
          ? { background: "#053321", border: "1px solid #085D3A", color: "#75E0A7", fontFamily: "var(--font-montserrat)" }
          : { background: "#4E1D09", border: "1px solid #93370D", color: "#FEC84B", fontFamily: "var(--font-montserrat)" }
      }
    >
      {isCompleted ? "Selesai" : "Proses"}
    </span>
  )

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ background: "#13161B", borderColor: "#22262F", boxShadow: "0px 1px 2px rgba(10,13,18,0.05)", fontFamily: "var(--font-montserrat)" }}
    >
      {/* Heading row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-4 text-left transition hover:brightness-110"
        style={{ padding: expanded ? "12px 20px 8px" : "16px 20px" }}
        aria-expanded={expanded}
        aria-label={`${expanded ? "Tutup" : "Buka"} detail pengerjaan: ${task.taskName}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {badge}
          <span className="truncate text-base font-semibold uppercase text-white" style={{ lineHeight: "24px" }}>
            {task.taskName}
          </span>
        </div>
        <ChevronIcon flipped={expanded} />
      </button>

      {/* Expanded content */}
      {expanded && (
        <div
          className="flex flex-col gap-5 rounded-xl border p-5"
          style={{ background: "#0C0E12", borderColor: "#22262F", boxShadow: "0px 1px 2px rgba(10,13,18,0.05)" }}
        >
          {task.description && (
            <p className="text-sm font-medium text-white" style={{ lineHeight: "20px" }}>
              {task.description}
            </p>
          )}

          {task.photoUrl && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase" style={{ color: "#94979C", lineHeight: "18px" }}>
                Foto Before
              </p>
              <div className="overflow-hidden rounded-xl" style={{ background: "#D9D9D9" }}>
                <PhotoDisplay url={task.photoUrl} title={task.taskName} />
              </div>
            </div>
          )}

          {task.photoAfterUrl && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase" style={{ color: "#75E0A7", lineHeight: "18px" }}>
                Foto After
              </p>
              <div className="overflow-hidden rounded-xl" style={{ background: "#D9D9D9" }}>
                <PhotoDisplay url={task.photoAfterUrl} title={`${task.taskName} - hasil`} />
              </div>
            </div>
          )}

          {!task.description && !task.photoUrl && !task.photoAfterUrl && (
            <p className="text-sm font-medium" style={{ color: "#5F5F5F" }}>
              Belum ada detail pengerjaan.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
