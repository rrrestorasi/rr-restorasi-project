"use client"

import { useRef, useState } from "react"
import { Trash2 } from "lucide-react"

/** Geser tombol ke ujung kanan untuk konfirmasi (seperti "slide to power off" iPhone). Enter/Spasi juga bisa. */
export function SlideConfirm({ label, busyLabel, busy, onConfirm }: { label: string; busyLabel: string; busy?: boolean; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(0)
  const [drag, setDrag] = useState<{ start: number; max: number } | null>(null)
  const max = () => (track.current ? track.current.clientWidth - 52 : 0) // lebar knob 48 + jarak 2×2

  function finish() {
    if (!drag) return
    const m = drag.max
    setDrag(null)
    if (x >= m * 0.85) {
      navigator.vibrate?.(15)
      onConfirm()
    }
    setX(0) // posisi akhir ditahan oleh `busy`; kalau gagal, knob kembali
  }

  const progress = drag ? x / drag.max : busy ? 1 : 0
  return (
    <div
      ref={track}
      data-no-sheet-drag
      className="relative h-14 select-none overflow-hidden rounded-full bg-red-50 ring-1 ring-red-100"
      style={{ touchAction: "none" }}
    >
      <div className="absolute inset-y-0 left-0 rounded-full bg-red-600/15" style={{ width: (busy ? max() : x) + 52, transition: drag ? "none" : "width .35s cubic-bezier(.34,1.4,.64,1)" }} />
      <span
        className="slide-shimmer pointer-events-none absolute inset-0 flex items-center justify-center pl-12 text-sm font-semibold text-red-600"
        style={{ opacity: 1 - progress * 1.6 }}
      >
        {busy ? busyLabel : label}
      </span>
      <button
        type="button"
        aria-label={label}
        disabled={busy}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag({ start: e.clientX - x, max: max() })
        }}
        onPointerMove={(e) => drag && setX(Math.min(drag.max, Math.max(0, e.clientX - drag.start)))}
        onPointerUp={finish}
        onPointerCancel={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onConfirm()
          }
        }}
        className="absolute left-0.5 top-0.5 flex h-[52px] w-[52px] cursor-grab items-center justify-center rounded-full bg-red-600 text-white shadow-md active:cursor-grabbing disabled:opacity-90"
        style={{ transform: `translateX(${busy ? max() : x}px)`, transition: drag ? "none" : "transform .35s cubic-bezier(.34,1.4,.64,1)" }}
      >
        <Trash2 size={20} />
      </button>
    </div>
  )
}
