"use client"

import { useEffect, useRef, useState } from "react"

// Chart tokens (validated: blue/orange pass all categorical checks on white)
const C = {
  series1: "#2a78d6",
  series2: "#eb6834",
  muted: "#A4A7AE",
  grid: "#EEEEEC",
  text: "#181D27",
  text2: "#535862",
  text3: "#A4A7AE",
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
}

const jt = (n: number) => `${Math.round(n / 1_000_000).toLocaleString("id-ID")} jt`
const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID")

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function Tooltip({ x, y, title, rows }: { x: number; y: number; title: string; rows: { color: string; label: string; value: string }[] }) {
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-[150px] whitespace-nowrap -translate-x-1/2 -translate-y-full rounded-md border border-[#E9EAEB] bg-white px-3 py-2 text-xs"
      style={{ left: x, top: y - 8 }}
    >
      <p className="mb-1 font-medium text-[#717680]">{title}</p>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#717680]">
            <span className="h-0.5 w-3 rounded-full" style={{ background: r.color }} />
            {r.label}
          </span>
          <span className="font-semibold tabular-nums text-[#181D27]">{r.value}</span>
        </div>
      ))}
    </div>
  )
}

export function LegendItem({ color, label, line }: { color: string; label: string; line?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-[#535862]">
      <span className={line ? "h-0.5 w-3.5 rounded-full" : "h-2.5 w-2.5 rounded-[2px]"} style={{ background: color }} />
      {label}
    </span>
  )
}

function TableToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      onClick={() => set(!on)}
      className="rounded-md border border-[#E9EAEB] px-2 py-1 text-xs font-medium text-[#535862] hover:bg-[#F5F5F7]"
    >
      {on ? "Grafik" : "Tabel"}
    </button>
  )
}

/* ---------- Omset per bulan: stacked columns (revenue + outstanding) ---------- */

export function MonthlyOmsetChart({ data }: { data: { month: string; omset: number; revenue: number }[] }) {
  const [table, setTable] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [ref, width] = useWidth<HTMLDivElement>()
  const step = 100_000_000
  const max = Math.ceil(Math.max(...data.map((d) => d.omset)) / step) * step
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step)
  const plotH = 200
  const last = data.length - 1
  const slot = width ? (width - 48) / data.length : 0

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <LegendItem color={C.series1} label="Revenue (terbayar)" />
          <LegendItem color={C.series2} label="Outstanding" />
        </div>
        <TableToggle on={table} set={setTable} />
      </div>

      {table ? (
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-[#E9EAEB] text-left text-xs text-[#717680]">
              <th className="py-2 font-medium">Bulan</th>
              <th className="py-2 text-right font-medium">Omset</th>
              <th className="py-2 text-right font-medium">Revenue</th>
              <th className="py-2 text-right font-medium">Outstanding</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.map((d) => (
              <tr key={d.month} className="border-b border-[#F3F3F1]">
                <td className="py-1.5 text-[#414651]">{d.month}</td>
                <td className="py-1.5 text-right text-[#181D27]">{rupiah(d.omset)}</td>
                <td className="py-1.5 text-right text-[#414651]">{rupiah(d.revenue)}</td>
                <td className="py-1.5 text-right text-[#414651]">{rupiah(d.omset - d.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div ref={ref} className="relative mt-4" style={{ height: plotH + 28 }} onMouseLeave={() => setHover(null)}>
          {/* gridlines + y ticks */}
          {ticks.map((t) => (
            <div key={t} className="absolute left-0 right-0 flex items-center" style={{ top: plotH - (t / max) * plotH }}>
              <span className="w-12 -translate-y-1/2 pr-2 text-right text-[11px] tabular-nums text-[#A4A7AE]">{t === 0 ? "0" : jt(t)}</span>
              <div className="h-px flex-1" style={{ background: C.grid }} />
            </div>
          ))}

          {/* columns */}
          <div className="absolute bottom-7 left-12 right-0 flex items-end" style={{ height: plotH }}>
            {data.map((d, i) => {
              const out = d.omset - d.revenue
              const dim = hover !== null && hover !== i
              return (
                <button
                  key={d.month}
                  type="button"
                  aria-label={`${d.month}: omset ${rupiah(d.omset)}, revenue ${rupiah(d.revenue)}, outstanding ${rupiah(out)}`}
                  className="relative flex h-full flex-1 flex-col items-center justify-end outline-none"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                >
                  {i === last && hover === null && (
                    <span className="absolute text-[11px] font-semibold tabular-nums text-[#181D27]" style={{ bottom: (d.omset / max) * plotH + 6 }}>
                      {jt(d.omset)}
                    </span>
                  )}
                  <div className="flex w-full max-w-[24px] flex-col transition-opacity" style={{ opacity: dim ? 0.35 : 1 }}>
                    <div className="rounded-t-[4px]" style={{ height: (out / max) * plotH, background: C.series2 }} />
                    <div className="mt-[2px]" style={{ height: Math.max(0, (d.revenue / max) * plotH - 2), background: C.series1 }} />
                  </div>
                </button>
              )
            })}
          </div>

          {/* x labels */}
          <div className="absolute bottom-0 left-12 right-0 flex">
            {data.map((d, i) => (
              <span key={d.month} className={`flex-1 text-center text-[11px] ${i === last ? "font-semibold text-[#181D27]" : "text-[#A4A7AE]"}`}>
                {d.month}
              </span>
            ))}
          </div>

          {hover !== null && slot > 0 && (
            <Tooltip
              x={Math.min(Math.max(48 + slot * hover + slot / 2, 100), width - 100)}
              y={plotH - (data[hover].omset / max) * plotH}
              title={`${data[hover].month} · Omset ${jt(data[hover].omset)}`}
              rows={[
                { color: C.series1, label: "Revenue", value: rupiah(data[hover].revenue) },
                { color: C.series2, label: "Outstanding", value: rupiah(data[hover].omset - data[hover].revenue) },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Mobil masuk: cumulative lines, this month vs last month ---------- */

export function CarsInPaceChart({ thisMonth, lastMonth }: { thisMonth: number[]; lastMonth: number[] }) {
  const [table, setTable] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [ref, width] = useWidth<HTMLDivElement>()
  const cum = (a: number[]) => a.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], [])
  const a = cum(thisMonth)
  const b = cum(lastMonth)
  const days = Math.max(a.length, b.length)
  const max = Math.ceil(Math.max(a.at(-1)!, b.at(-1)!) / 10) * 10
  const H = 180
  const padL = 28, padR = 28, padT = 10
  const W = width
  const x = (i: number) => padL + (i / (days - 1)) * (W - padL - padR)
  const y = (v: number) => padT + (1 - v / max) * (H - padT)
  const path = (s: number[]) => s.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("")
  const area = (s: number[]) => `${path(s)}L${x(s.length - 1)},${y(0)}L${x(0)},${y(0)}Z`
  const ticks = [0, max / 2, max]

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <LegendItem color={C.series1} label="Bulan ini" line />
          <LegendItem color={C.muted} label="Bulan lalu" line />
        </div>
        <TableToggle on={table} set={setTable} />
      </div>

      {table ? (
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-[#E9EAEB] text-left text-xs text-[#717680]">
              <th className="py-2 font-medium">Minggu</th>
              <th className="py-2 text-right font-medium">Bulan ini</th>
              <th className="py-2 text-right font-medium">Bulan lalu</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {[7, 14, 21, days].map((d, i) => (
              <tr key={d} className="border-b border-[#F3F3F1]">
                <td className="py-1.5 text-[#414651]">s/d hari {Math.min(d, days)} {i === 3 ? "(akhir)" : ""}</td>
                <td className="py-1.5 text-right text-[#181D27]">{a[Math.min(d, a.length) - 1]}</td>
                <td className="py-1.5 text-right text-[#414651]">{b[Math.min(d, b.length) - 1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div
          ref={ref}
          className="relative mt-4"
          style={{ height: H + 24 }}
          onMouseMove={(e) => {
            if (!W) return
            const r = e.currentTarget.getBoundingClientRect()
            const i = Math.round(((e.clientX - r.left - padL) / (W - padL - padR)) * (days - 1))
            setHover(Math.max(0, Math.min(days - 1, i)))
          }}
          onMouseLeave={() => setHover(null)}
        >
          {W > 0 && (
            <svg width={W} height={H + 24} className="block">
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={C.grid} />
                  <text x={padL - 6} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill={C.text3}>{t}</text>
                </g>
              ))}
              {[1, 10, 20, 30].filter((d) => d <= days).map((d) => (
                <text key={d} x={x(d - 1)} y={H + 18} textAnchor="middle" fontSize="11" fill={C.text3}>{d}</text>
              ))}
              <path d={area(a)} fill={C.series1} opacity={0.1} />
              <path d={path(b)} fill="none" stroke={C.muted} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              <path d={path(a)} fill="none" stroke={C.series1} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={y(0)} stroke="#D5D7DA" />}
              {[{ s: b, c: C.muted }, { s: a, c: C.series1 }].map(({ s, c }) => {
                const i = hover !== null ? Math.min(hover, s.length - 1) : s.length - 1
                return <circle key={c} cx={x(i)} cy={y(s[i])} r={4} fill={c} stroke="#fff" strokeWidth={2} />
              })}
              {hover === null && (
                <>
                  <text x={x(a.length - 1) + 8} y={y(a.at(-1)!)} dominantBaseline="middle" fontSize="12" fontWeight="600" fill={C.text}>{a.at(-1)}</text>
                  <text x={x(b.length - 1) + 8} y={y(b.at(-1)!)} dominantBaseline="middle" fontSize="12" fill={C.text2}>{b.at(-1)}</text>
                </>
              )}
            </svg>
          )}
          {hover !== null && (
            <Tooltip
              x={Math.min(Math.max(x(hover), 80), W - 80)}
              y={y(Math.max(a[Math.min(hover, a.length - 1)], b[Math.min(hover, b.length - 1)]))}
              title={`Hari ke-${hover + 1} (kumulatif)`}
              rows={[
                { color: C.series1, label: "Bulan ini", value: `${a[Math.min(hover, a.length - 1)]} unit` },
                { color: C.muted, label: "Bulan lalu", value: `${b[Math.min(hover, b.length - 1)]} unit` },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Status pembayaran: tall segmented bar ---------- */

const STATUS_COLOR: Record<string, { bg: string; fg: string }> = {
  Lunas: { bg: C.good, fg: "#ffffff" },
  Sebagian: { bg: C.warning, fg: "#0b0b0b" },
  "Belum bayar": { bg: C.critical, fg: "#ffffff" },
}

export function PaymentSegmentBar({ parts }: { parts: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<string | null>(null)
  const total = parts.reduce((s, p) => s + p.value, 0)
  return (
    <div>
      <div className="flex h-7 gap-[2px]" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
        {parts.filter((p) => p.value > 0).map((p) => {
          const share = p.value / total
          const col = STATUS_COLOR[p.label]
          return (
            <div
              key={p.label}
              className="flex items-center rounded-[4px] px-2 text-[11px] font-semibold transition-opacity"
              style={{ width: `${share * 100}%`, background: col.bg, color: col.fg, opacity: hover && hover !== p.label ? 0.4 : 1 }}
              onMouseEnter={() => setHover(p.label)}
              onMouseLeave={() => setHover(null)}
              title={`${p.label}: ${p.value} unit (${Math.round(share * 100)}%)`}
            >
              {share >= 0.15 ? `${Math.round(share * 100)}%` : ""}
            </div>
          )
        })}
      </div>
      <div className="mt-3 space-y-2">
        {parts.map((p) => (
          <div key={p.label} className="flex items-center justify-between text-sm">
            <LegendItem color={STATUS_COLOR[p.label].bg} label={p.label} />
            <span className="tabular-nums text-[#181D27]">
              {p.value} <span className="text-[#A4A7AE]">unit · {Math.round((p.value / total) * 100)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Merek mobil: ranked horizontal bars, one series ---------- */

export function BrandBars({ data }: { data: { brand: string; count: number }[] }) {
  const max = Math.max(...data.map((b) => b.count))
  return (
    <div className="space-y-2.5">
      {data.map((b) => (
        <div key={b.brand} className="grid grid-cols-[96px_1fr] items-center gap-3">
          <span className="truncate text-sm text-[#414651]">{b.brand}</span>
          <div className="flex items-center gap-2">
            <div className="h-2.5 rounded-r-[4px]" style={{ width: `${(b.count / max) * 85}%`, background: C.series1 }} />
            <span className="text-xs font-semibold tabular-nums text-[#181D27]">{b.count}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
