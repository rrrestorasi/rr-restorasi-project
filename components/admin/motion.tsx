"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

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
      if (!el || innerWidth >= 640 || el.scrollTop > 0 || (e.target as Element).closest("[data-no-sheet-drag]")) return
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

/** Geser kiri/kanan (layar sentuh) untuk pindah ke tab sebelah. `hrefs` urut sesuai tab, `index` = tab aktif.
 *  Isi baru meluncur masuk dari arah perpindahan (juga saat tab di-tap). */
export function SwipeNav({ hrefs, index, children }: { hrefs: string[]; index: number; children: React.ReactNode }) {
  const router = useRouter()
  const box = useRef<HTMLDivElement>(null)
  const prevIndex = useRef(index)
  const drag = useRef<{ x: number; y: number; dx: number; on: boolean | null } | null>(null)

  // Isi meluncur masuk dari arah tab baru.
  useLayoutEffect(() => {
    const el = box.current
    const dir = Math.sign(index - prevIndex.current)
    prevIndex.current = index
    if (!el || !dir || reduced()) return
    el.animate([{ transform: `translateX(${dir * 40}px)`, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,0,0,1)" })
  }, [index])

  function scrollsSideways(t: EventTarget | null) {
    for (let n = t as HTMLElement | null; n && n !== box.current; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX
      if ((ox === "auto" || ox === "scroll") && n.scrollWidth > n.clientWidth) return true
    }
    return false
  }
  function start(e: React.TouchEvent) {
    const t = e.touches[0]
    // Abaikan tepi layar (gestur "kembali" iOS) dan area yang bisa di-scroll menyamping.
    // Popup / sheet / slider ada di dalam pohon ini (React) — sentuhan di sana bukan geser tab.
    if ((e.target as Element).closest(".pop-overlay, [data-no-sheet-drag], [role=status]")) return
    if (e.touches.length > 1 || t.clientX < 24 || t.clientX > innerWidth - 24 || scrollsSideways(e.target)) return
    drag.current = { x: t.clientX, y: t.clientY, dx: 0, on: null }
  }
  function move(e: React.TouchEvent) {
    const d = drag.current
    if (!d) return
    const dx = e.touches[0].clientX - d.x
    const dy = e.touches[0].clientY - d.y
    if (d.on === null && Math.hypot(dx, dy) > 10) d.on = Math.abs(dx) > Math.abs(dy) * 1.5
    if (!d.on) return
    const edge = (dx > 0 && index === 0) || (dx < 0 && index === hrefs.length - 1)
    d.dx = dx
    const el = box.current!
    el.style.transition = "none"
    el.style.transform = `translateX(${dx * (edge ? 0.12 : 0.35)}px)`
  }
  function end() {
    const d = drag.current
    drag.current = null
    const el = box.current
    if (!el || !d?.on) return
    el.style.transition = "transform .3s cubic-bezier(.2,0,0,1)"
    el.style.transform = ""
    const to = d.dx < -70 ? index + 1 : d.dx > 70 ? index - 1 : index
    if (to !== index && hrefs[to]) router.push(hrefs[to], { scroll: false })
  }

  return <div ref={box} onTouchStart={start} onTouchMove={move} onTouchEnd={end} onTouchCancel={end} style={{ touchAction: "pan-y pinch-zoom" }}>{children}</div>
}

/**
 * Exaggeration untuk error: setiap pesan [role=alert] yang muncul membuat kolomnya bergoyang
 * dan berbingkai merah (hilang saat diketik ulang); error tingkat form (mis. login gagal)
 * menggoyang seluruh form. HP bergetar singkat bila didukung. Dipasang sekali di root layout.
 */
export function ErrorMotion() {
  useEffect(() => {
    const shake = (el: Element) => {
      el.classList.remove("err-shake")
      void (el as HTMLElement).offsetWidth // restart animasi
      el.classList.add("err-shake")
      el.addEventListener("animationend", () => el.classList.remove("err-shake"), { once: true })
    }
    const mo = new MutationObserver((records) => {
      const alerts = new Set<Element>()
      for (const r of records)
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return
          if (n.matches('[role="alert"]')) alerts.add(n)
          n.querySelectorAll('[role="alert"]').forEach((a) => alerts.add(a))
        })
      if (!alerts.size) return
      for (const a of alerts) {
        if (!a.textContent?.trim() || a.closest("next-route-announcer")) continue
        const box = a.parentElement
        // Kolom tunggal di wadah yang sama = error per kolom; selain itu error tingkat form.
        const fields = box ? box.querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea") : []
        const field = box && box.tagName !== "FORM" && fields.length === 1 ? fields[0] : null
        if (field) {
          shake(field)
          field.classList.add("err-ring")
          field.addEventListener("input", () => field.classList.remove("err-ring"), { once: true })
        } else shake(a.closest("form") ?? a)
      }
      navigator.vibrate?.([30, 40, 30])
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])
  return null
}

/**
 * Peak-end: momen penutup yang berkesan — hujan konfeti dari atas + kartu stempel di tengah layar
 * (masuk memantul, garis centang tergambar, lalu memudar). Dipakai saat semua pengerjaan selesai
 * dan saat unit lunas. Tidak menghalangi klik.
 */
export function celebrate({ title, sub, stamp }: { title: string; sub?: string; stamp?: boolean }) {
  navigator.vibrate?.([20, 60, 40])
  if (reduced()) return
  const colors = ["#17B26A", "#2563eb", "#F79009", "#db2777", "#7c3aed"]
  for (let i = 0; i < 70; i++) {
    const p = document.createElement("span")
    const x = Math.random() * innerWidth
    Object.assign(p.style, {
      position: "fixed", left: `${x}px`, top: "-12px", width: "7px", height: i % 3 ? "7px" : "3px", borderRadius: i % 4 ? "2px" : "50%",
      background: colors[i % colors.length], pointerEvents: "none", zIndex: "100",
    })
    document.body.appendChild(p)
    const drift = (Math.random() - 0.5) * 160
    p.animate(
      [{ transform: "translate(0,0) rotate(0)", opacity: 1 },
       { transform: `translate(${drift}px, ${innerHeight * (0.7 + Math.random() * 0.4)}px) rotate(${Math.random() * 720}deg)`, opacity: 0.2 }],
      { duration: 1400 + Math.random() * 900, delay: Math.random() * 250, easing: "cubic-bezier(.25,.5,.5,1)", fill: "backwards" },
    ).onfinish = () => p.remove()
  }
  const card = document.createElement("div")
  card.setAttribute("role", "status")
  card.className = "celebrate-card"
  card.innerHTML = `
    <div class="celebrate-badge${stamp ? " is-stamp" : ""}">
      ${stamp ? `<span>${title}</span>` : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`}
    </div>
    ${stamp ? "" : `<p class="celebrate-title"></p>`}
    ${sub ? `<p class="celebrate-sub"></p>` : ""}`
  const t = card.querySelector(".celebrate-title")
  if (t) t.textContent = title
  const s = card.querySelector(".celebrate-sub")
  if (s) s.textContent = sub ?? ""
  document.body.appendChild(card)
  card.animate([{ opacity: 1 }, { opacity: 0, transform: "translate(-50%,-50%) scale(.96)" }], { duration: 350, delay: 1700, fill: "forwards", easing: "ease-in" }).onfinish = () => card.remove()
}
