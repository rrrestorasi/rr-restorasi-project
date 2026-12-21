"use client"

import { useEffect, useRef } from "react"

/**
 * Taruh di dalam blok footer (.doc-push) halaman 1 dokumen cetak (invoice / work order).
 * Saat mode cetak aktif, baris tabel item dipecah per halaman A4 (data-break) dan footer diberi
 * jarak (--gap) supaya jatuh tepat di dasar halaman terakhir item — tidak pernah terpotong.
 * Diukur dalam layout cetak; tinggi halaman = lebar × √2 (A4), jadi tidak bergantung printer.
 */
export function DocPages() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const foot = ref.current?.parentElement
    const page = foot?.closest<HTMLElement>(".doc-page1")
    if (!foot || !page) return
    // Safari/iOS (WebKit) memakai margin & skala cetak sendiri yang tidak bisa diukur dari JS:
    // di sana footer cukup mengalir setelah item, didorong ke bawah hanya kalau semuanya muat 1 halaman (CSS).
    if (navigator.vendor === "Apple Computer, Inc.") {
      page.setAttribute("data-flow", "css")
      return
    }
    const rows = [...page.querySelectorAll<HTMLElement>("tbody > tr")]
    const thead = page.querySelector<HTMLElement>("thead")

    const reset = () => {
      rows.forEach((r) => r.removeAttribute("data-break"))
      foot.removeAttribute("data-break")
      page.style.removeProperty("--gap")
    }
    const layout = () => {
      reset()
      const box = page.getBoundingClientRect()
      const top = box.top
      const k = box.width / page.offsetWidth || 1 // zoom layar (FitToWidth); 1 saat cetak
      const pageH = box.width * Math.SQRT2 - 16 * k // sedikit cadangan
      const padB = (parseFloat(getComputedStyle(page).paddingBottom) || 0) * k
      const head = thead?.getBoundingClientRect().height ?? 0
      const footH = foot.getBoundingClientRect().height
      let y = rows[0] ? rows[0].getBoundingClientRect().top - top : 0 // posisi di halaman saat ini
      let prevBottom = y
      for (const r of rows) {
        const b = r.getBoundingClientRect()
        const h = b.bottom - top - prevBottom
        prevBottom = b.bottom - top
        if (y + h > pageH && y > head + 1) {
          r.setAttribute("data-break", "")
          y = head
        }
        y += h
      }
      y += foot.getBoundingClientRect().top - top - parseFloat(getComputedStyle(foot).marginTop) * k - prevBottom
      let gap = pageH - padB - footH - y
      if (gap < 16 * k) {
        // footer tidak muat: pindah ke halaman baru, tetap di dasar
        foot.setAttribute("data-break", "")
        gap = pageH - padB - footH
      }
      page.style.setProperty("--gap", `${Math.max(16, Math.floor(gap / k))}px`)
    }

    const mq = matchMedia("print")
    const onChange = () => (mq.matches ? layout() : reset())
    mq.addEventListener("change", onChange)
    addEventListener("beforeprint", layout)
    addEventListener("afterprint", reset)
    if (mq.matches) layout()
    return () => {
      mq.removeEventListener("change", onChange)
      removeEventListener("beforeprint", layout)
      removeEventListener("afterprint", reset)
    }
  }, [])
  return <span ref={ref} hidden />
}
