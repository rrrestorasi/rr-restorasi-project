"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/** Counts the number inside an id-ID formatted text up from 0 ("Rp46,2jt", "1.250"). Re-runs when text changes. */
export function CountUp({ text, duration = 800 }: { text: string; duration?: number }) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    const m = text.match(/\d[\d.]*(,\d+)?/)
    if (!m || reduced()) return setShown(text)
    const target = parseFloat(m[0].replace(/\./g, "").replace(",", "."))
    const dec = m[1] ? m[1].length - 1 : 0
    const fmt = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: dec, maximumFractionDigits: dec })
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setShown(text.slice(0, m.index) + fmt(target * ease(t)) + text.slice(m.index! + m[0].length))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, duration])
  return <>{shown}</>
}

/** Sliding active pill for a row of tab links. Put inside a `relative` container whose active link has aria-current. */
export function SlidePill({ className = "bg-[#181D27]" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  const params = useSearchParams()
  useLayoutEffect(() => {
    const pill = ref.current
    const box = pill?.parentElement
    const active = box?.querySelector<HTMLElement>(":scope > [aria-current]")
    if (!pill || !box) return
    box.dataset.pill = active ? "on" : "off"
    if (!active) return void (pill.style.opacity = "0")
    const first = pill.style.opacity !== "1"
    pill.style.transition = first || reduced() ? "none" : ""
    Object.assign(pill.style, { opacity: "1", left: `${active.offsetLeft}px`, top: `${active.offsetTop}px`, width: `${active.offsetWidth}px`, height: `${active.offsetHeight}px` })
  }, [pathname, params])
  return <span ref={ref} aria-hidden className={`slide-pill pointer-events-none absolute rounded-full opacity-0 ${className}`} />
}

/** FLIP: rows marked data-flip="<id>" glide to their new place when the list re-orders. */
export function useFlip(ref: React.RefObject<HTMLElement | null>, key: string) {
  const prev = useRef<Map<string, number>>(new Map())
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const items = [...el.querySelectorAll<HTMLElement>("[data-flip]")]
    const next = new Map(items.map((n) => [n.dataset.flip!, n.offsetTop]))
    if (prev.current.size && !reduced()) {
      for (const n of items) {
        const before = prev.current.get(n.dataset.flip!)
        const dy = before == null ? null : before - next.get(n.dataset.flip!)!
        if (dy) n.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,0,0,1)" })
        else if (dy == null) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
      }
    }
    prev.current = next
  }, [ref, key])
}

/** Small confetti burst from a point (or an element's centre). */
export function burst(at: { x: number; y: number } | Element | null, colors = ["#17B26A", "#2563eb", "#F79009", "#db2777"]) {
  if (!at || reduced()) return
  const r = at instanceof Element ? at.getBoundingClientRect() : null
  const x = r ? r.left + r.width / 2 : (at as { x: number }).x
  const y = r ? r.top + r.height / 2 : (at as { y: number }).y
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span")
    const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.4
    const d = 40 + Math.random() * 50
    Object.assign(p.style, {
      position: "fixed", left: `${x}px`, top: `${y}px`, width: "6px", height: i % 2 ? "6px" : "3px", borderRadius: "2px",
      background: colors[i % colors.length], pointerEvents: "none", zIndex: "100",
    })
    document.body.appendChild(p)
    p.animate(
      [{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
       { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 30}px) rotate(${Math.random() * 360}deg) scale(.6)`, opacity: 0 }],
      { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.6,.3,1)" },
    ).onfinish = () => p.remove()
  }
}

/** Mouse position for `.spotlight` cards + thin top progress bar on in-app navigation. Mount once in the admin layout. */
export function MotionRoot() {
  const pathname = usePathname()
  const params = useSearchParams()
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(".spotlight")
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty("--mx", `${e.clientX - r.left}px`)
      card.style.setProperty("--my", `${e.clientY - r.top}px`)
    }
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a")
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.href === location.href || url.pathname.startsWith("/api")) return
      bar.current?.setAttribute("data-state", "loading")
    }
    // Bottom sheet (popup di HP): tarik ke bawah dari bagian atas sheet untuk menutup.
    let sheet: { el: HTMLElement; y: number; t: number; dy: number } | null = null
    const tStart = (e: TouchEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(".pop-overlay > *")
      if (!el || innerWidth >= 640 || el.scrollTop > 0) return
      sheet = { el, y: e.touches[0].clientY, t: e.timeStamp, dy: 0 }
    }
    const tMove = (e: TouchEvent) => {
      if (!sheet) return
      sheet.dy = Math.max(0, e.touches[0].clientY - sheet.y)
      sheet.el.style.transition = "none"
      sheet.el.style.transform = `translateY(${sheet.dy}px)`
    }
    const tEnd = (e: TouchEvent) => {
      if (!sheet) return
      const { el, dy, t } = sheet
      sheet = null
      el.style.transition = ""
      el.style.transform = ""
      if (dy > 110 || (dy > 50 && dy / Math.max(1, e.timeStamp - t) > 0.6)) (el.parentElement as HTMLElement).click()
    }
    document.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("click", click, true)
    document.addEventListener("touchstart", tStart, { passive: true })
    document.addEventListener("touchmove", tMove, { passive: true })
    document.addEventListener("touchend", tEnd)
    document.addEventListener("touchcancel", tEnd)
    return () => {
      document.removeEventListener("pointermove", move)
      document.removeEventListener("click", click, true)
      document.removeEventListener("touchstart", tStart)
      document.removeEventListener("touchmove", tMove)
      document.removeEventListener("touchend", tEnd)
      document.removeEventListener("touchcancel", tEnd)
    }
  }, [])

  useEffect(() => {
    const el = bar.current
    if (el?.dataset.state === "loading") el.setAttribute("data-state", "done")
  }, [pathname, params])

  return <div ref={bar} className="nav-progress print:hidden" aria-hidden onAnimationEnd={(e) => e.currentTarget.dataset.state === "done" && e.currentTarget.removeAttribute("data-state")} />
}
