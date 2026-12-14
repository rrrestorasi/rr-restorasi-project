"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Shows a fixed-width document (invoice, work order, tanda terima) scaled down to fit narrow
 * screens instead of scrolling sideways. Uses CSS `zoom` so the page height shrinks too.
 * Print is untouched (zoom reset, wrapper drops out of layout).
 */
export function FitToWidth({ width = 768, children }: { width?: number; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  const fitting = scale < 1
  return (
    <div ref={box} className="print:contents">
      <div
        style={fitting ? ({ zoom: scale, width } as React.CSSProperties) : undefined}
        className="print:!w-auto print:![zoom:1]"
      >
        {children}
      </div>
    </div>
  )
}
