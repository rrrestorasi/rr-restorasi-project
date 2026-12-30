"use client"

import { EmptyState } from "@/components/admin/empty-state"
import { Car, Wallet } from "lucide-react"
import { useCallback, useEffect, useId, useRef, useState } from "react"
import { rupiah } from "@/lib/utils/rupiah"
import { CountUp } from "@/components/admin/motion"

// Chart tokens. Violet + orange validated together (all categorical checks pass on white).
// Gradients only lighten toward the top; the base stop is the validated hue.
// Brand blue is reserved for primary actions; green only for "good" status.
const C = {
  // series colours follow the chosen theme (globals.css: --series-1 / --series-2)
  s1: "var(--series-1)",
  s1Top: "var(--series-1-top)",
  v: "var(--series-1)",
  vTop: "var(--series-1-top)",
  s2: "var(--series-2)",
  s2Top: "var(--series-2-top)",
  // neutrals come from CSS vars so they follow light/dark (globals.css)
  muted: "var(--chart-muted)",
  grid: "var(--chart-grid)",
  text: "var(--chart-text)",
  text2: "var(--chart-text2)",
  text3: "var(--chart-text3)",
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
}

const CHIP = { background: "color-mix(in srgb, var(--series-1) 10%, transparent)", color: "var(--series-1-ink)" }

// Merek Mobil: one fixed colour per brand (colour follows the brand, not its rank).
const CATEGORICAL = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#6250d6", "#e34948", "#008300"]
const BRAND_COLOR: Record<string, string> = {
  Toyota: "#2a78d6", Honda: "#eb6834", "Mercedes-Benz": "#1baf7a", BMW: "#eda100",
  Mitsubishi: "#e87ba4", Lexus: "#6250d6", Nissan: "#e34948", Hyundai: "#008300",
}
function brandColors(brands: string[]) {
  const used = new Set<string>()
  const out: Record<string, string> = {}
  for (const b of brands) if (BRAND_COLOR[b]) used.add((out[b] = BRAND_COLOR[b]))
  for (const b of brands) {
    if (out[b]) continue
    if (b === "Lainnya") { out[b] = "#B4B8C0"; continue }
    out[b] = CATEGORICAL.find((c) => !used.has(c)) ?? CATEGORICAL[0]
    used.add(out[b])
  }
  return out
}

const money = (n: number) =>
  n >= 1_000_000_000
    ? `${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`
    : `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`

function niceStep(max: number, target = 4) {
  const raw = max / target
  const pow = 10 ** Math.floor(Math.log10(raw))
  const n = raw / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow
}

function useWidth<T extends HTMLElement>() {
  const [w, setW] = useState(0)
  // Callback ref: elemen grafik dipasang ulang tiap kali pindah Tabel ↔ Grafik, jadi pengukurnya ikut dipasang ulang.
  const ref = useCallback((el: T) => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

// Monotone-ish smooth path (Catmull-Rom → cubic Bézier, clamped tension)
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return ""
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
    const t = 0.18
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t]
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t]
    // clamp control y between segment ends so the curve never overshoots
    const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1])
    c1[1] = Math.min(hi, Math.max(lo, c1[1]))
    c2[1] = Math.min(hi, Math.max(lo, c2[1]))
    d += `C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

function Tooltip({ x, y, title, rows }: { x: number; y: number; title: string; rows: { color: string; label: string; value: string }[] }) {
  return (
    <div
      className="glass-strong pointer-events-none absolute z-10 min-w-[160px] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/80 px-3 py-2 text-xs"
      style={{ left: x, top: y - 10 }}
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
      <span className={line ? "h-0.5 w-3.5 rounded-full" : "h-2.5 w-2.5 rounded-full"} style={{ background: color }} />
      {label}
    </span>
  )
}

function TableToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      onClick={() => set(!on)}
      className="rounded-md border border-[#E9EAEB] bg-white/60 px-2 py-1 text-xs font-medium text-[#535862] hover:bg-white"
    >
      {on ? "Grafik" : "Tabel"}
    </button>
  )
}

/* ---------- Omset: stacked gradient columns (revenue + outstanding) ---------- */

export function OmsetChart({ data }: { data: { label: string; omset: number; revenue: number }[] }) {
  const [table, setTable] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [ref, width] = useWidth<HTMLDivElement>()
  const peak = Math.max(10_000_000, ...data.map((d) => d.omset))
  const step = niceStep(peak)
  const max = Math.ceil(peak / step) * step
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step)
  const H = 210
  const axisW = 52
  const last = data.length - 1
  const slot = width ? (width - axisW) / data.length : 0
  const colW = Math.min(28, Math.max(10, slot * 0.5))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <LegendItem color={C.s1} label="Terbayar" />
          <LegendItem color={C.s2} label="Outstanding" />
        </div>
        <TableToggle on={table} set={setTable} />
      </div>

      {table ? (
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-[#E9EAEB] text-left text-xs text-[#717680]">
              <th className="py-2 font-medium">Periode</th>
              <th className="py-2 text-right font-medium">Omset</th>
              <th className="py-2 text-right font-medium">Terbayar</th>
              <th className="py-2 text-right font-medium">Outstanding</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.map((d) => (
              <tr key={d.label} className="border-b border-black/5">
                <td className="py-1.5 text-[#414651]">{d.label}</td>
                <td className="py-1.5 text-right text-[#181D27]">{rupiah(d.omset)}</td>
                <td className="py-1.5 text-right text-[#414651]">{rupiah(d.revenue)}</td>
                <td className="py-1.5 text-right text-[#414651]">{rupiah(d.omset - d.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div ref={ref} className="relative mt-4" style={{ height: H + 28 }} onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <div key={t} className="absolute left-0 right-0 flex items-center" style={{ top: H - (t / max) * H }}>
              <span className="-translate-y-1/2 pr-2 text-right text-[11px] tabular-nums text-[#98A2B3]" style={{ width: axisW }}>
                {t === 0 ? "0" : money(t)}
              </span>
              <div className="h-px flex-1" style={{ background: C.grid }} />
            </div>
          ))}

          <div className="absolute bottom-7 right-0 flex items-end" style={{ left: axisW, height: H }}>
            {data.map((d, i) => {
              const out = d.omset - d.revenue
              const active = hover === i || (hover === null && i === last)
              return (
                <button
                  key={d.label}
                  type="button"
                  aria-label={`${d.label}: omset ${rupiah(d.omset)}, terbayar ${rupiah(d.revenue)}, outstanding ${rupiah(out)}`}
                  className="relative flex h-full flex-1 flex-col items-center justify-end outline-none"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                >
                  {hover === i && <span className="absolute inset-x-1 inset-y-0 rounded-md" style={{ background: "color-mix(in srgb, var(--series-1) 7%, transparent)" }} />}
                  {i === last && hover === null && (
                    <span
                      className="absolute rounded-md bg-[#181D27] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white"
                      style={{ bottom: (d.omset / max) * H + 8 }}
                    >
                      {money(d.omset)}
                    </span>
                  )}
                  <div className="relative flex flex-col transition-opacity" style={{ width: colW, opacity: hover !== null && !active ? 0.45 : 1 }}>
                    {out > 0 && (
                      <div
                        className="mb-[2px] rounded-t-[6px]"
                        style={{ height: (out / max) * H, background: `linear-gradient(180deg, ${C.s2Top}, ${C.s2})` }}
                      />
                    )}
                    <div
                      className={out > 0 ? "" : "rounded-t-[6px]"}
                      style={{ height: Math.max(0, (d.revenue / max) * H - (out > 0 ? 2 : 0)), background: `linear-gradient(180deg, ${C.s1Top}, ${C.s1})` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <div className="absolute bottom-0 right-0 flex" style={{ left: axisW }}>
            {data.map((d, i) => (
              <span key={d.label} className={`flex-1 text-center text-[11px] ${i === last ? "font-semibold text-[#181D27]" : "text-[#98A2B3]"}`}>
                {d.label}
              </span>
            ))}
          </div>

          {hover !== null && slot > 0 && (
            <Tooltip
              x={Math.min(Math.max(axisW + slot * hover + slot / 2, 100), width - 100)}
              y={H - (data[hover].omset / max) * H}
              title={`${data[hover].label} · Omset Rp${money(data[hover].omset)}`}
              rows={[
                { color: C.s1, label: "Terbayar", value: rupiah(data[hover].revenue) },
                { color: C.s2, label: "Outstanding", value: rupiah(data[hover].omset - data[hover].revenue) },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- Mobil masuk: smooth cumulative lines with gradient area ---------- */

export function PaceChart({ now, prev, labels, nowLabel, prevLabel }: {
  now: number[]; prev: number[]; labels: string[]; nowLabel: string; prevLabel: string
}) {
  const [table, setTable] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [ref, W] = useWidth<HTMLDivElement>()
  const gid = useId().replace(/:/g, "")
  const cum = (a: number[]) => a.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], [])
  const a = cum(now)
  const b = cum(prev)
  const n = Math.max(a.length, b.length, labels.length)
  const peak = Math.max(3, a.at(-1) ?? 0, b.at(-1) ?? 0)
  const step = niceStep(peak, 3)
  const max = Math.ceil(peak / step) * step
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step)
  const H = 190
  const padL = 34, padR = 30, padT = 12
  const x = (i: number) => padL + (i / (n - 1)) * (W - padL - padR)
  const y = (v: number) => padT + (1 - v / max) * (H - padT)
  const ptsA = a.map((v, i) => [x(i), y(v)] as [number, number])
  const ptsB = b.map((v, i) => [x(i), y(v)] as [number, number])
  const lineA = smooth(ptsA)
  const areaA = `${lineA}L${x(a.length - 1)},${y(0)}L${x(0)},${y(0)}Z`
  const tickIdx = n <= 12 ? labels.map((_, i) => i) : [0, 9, 19, n - 1]
  const at = (s: number[], i: number) => s[Math.min(i, s.length - 1)]

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <LegendItem color={C.v} label={nowLabel} line />
          <LegendItem color={C.muted} label={prevLabel} line />
        </div>
        <TableToggle on={table} set={setTable} />
      </div>

      {table ? (
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-[#E9EAEB] text-left text-xs text-[#717680]">
              <th className="py-2 font-medium">s/d</th>
              <th className="py-2 text-right font-medium">{nowLabel}</th>
              <th className="py-2 text-right font-medium">{prevLabel}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {tickIdx.map((i) => (
              <tr key={i} className="border-b border-black/5">
                <td className="py-1.5 text-[#414651]">{labels[i]}</td>
                <td className="py-1.5 text-right text-[#181D27]">{i < a.length ? a[i] : "—"}</td>
                <td className="py-1.5 text-right text-[#414651]">{at(b, i)}</td>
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
            const i = Math.round(((e.clientX - r.left - padL) / (W - padL - padR)) * (n - 1))
            setHover(Math.max(0, Math.min(n - 1, i)))
          }}
          onMouseLeave={() => setHover(null)}
        >
          {W > 0 && (
            <svg width={W} height={H + 24} className="block overflow-visible">
              <defs>
                <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.v} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={C.v} stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`stroke-${gid}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={C.vTop} />
                  <stop offset="100%" stopColor={C.v} />
                </linearGradient>
              </defs>
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={C.grid} />
                  <text x={padL - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill={C.text3}>{t}</text>
                </g>
              ))}
              {tickIdx.map((i) => (
                <text key={i} x={x(i)} y={H + 18} textAnchor="middle" fontSize="11" fill={C.text3}>{labels[i]}</text>
              ))}
              <path d={areaA} fill={`url(#fill-${gid})`} />
              <path d={smooth(ptsB)} fill="none" stroke={C.muted} strokeWidth={2} strokeLinecap="round" />
              <path d={lineA} fill="none" stroke={`url(#stroke-${gid})`} strokeWidth={2.5} strokeLinecap="round" />
              {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={y(0)} stroke="var(--chart-grid-strong)" />}
              {[{ s: b, c: C.muted }, { s: a, c: C.v }].map(({ s, c }) => {
                const i = hover !== null ? Math.min(hover, s.length - 1) : s.length - 1
                return (
                  <g key={c}>
                    <circle cx={x(i)} cy={y(s[i])} r={9} fill={c} opacity={0.15} />
                    <circle cx={x(i)} cy={y(s[i])} r={4} fill={c} stroke="var(--chart-surface)" strokeWidth={2} />
                  </g>
                )
              })}
              {hover === null && (
                <>
                  <text x={x(a.length - 1) + 12} y={y(a.at(-1)!)} dominantBaseline="middle" fontSize="12" fontWeight="700" fill={C.text}>{a.at(-1)}</text>
                  <text x={x(b.length - 1) + 12} y={y(b.at(-1)!)} dominantBaseline="middle" fontSize="12" fill={C.text2}>{b.at(-1)}</text>
                </>
              )}
            </svg>
          )}
          {hover !== null && W > 0 && (
            <Tooltip
              x={Math.min(Math.max(x(hover), 90), W - 90)}
              y={y(Math.max(at(a, hover), at(b, hover)))}
              title={`s/d ${labels[hover]} (kumulatif)`}
              rows={[
                { color: C.v, label: nowLabel, value: hover < a.length ? `${a[hover]} unit` : "—" },
                { color: C.muted, label: prevLabel, value: `${at(b, hover)} unit` },
              ]}
            />
          )}
        </div>
      )}
    </div>
  )
}

/* ---------- KPI sparkline ---------- */

export function Sparkline({ values, color = C.s1 }: { values: number[]; color?: string }) {
  const gid = useId().replace(/:/g, "")
  if (values.length < 2) return null
  const w = 96, h = 32
  const min = Math.min(...values), max = Math.max(...values)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 4) + 2, h - 3 - ((v - min) / (max - min || 1)) * (h - 8)] as [number, number])
  const line = smooth(pts)
  const last = pts.at(-1)!
  return (
    <svg width={w} height={h} aria-hidden="true">
      <defs>
        <linearGradient id={`sp-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line}L${last[0]},${h}L${pts[0][0]},${h}Z`} fill={`url(#sp-${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={color} />
    </svg>
  )
}

/* ---------- Status pembayaran: tall segmented bar ---------- */

const STATUS: Record<string, string> = {
  Lunas: C.good,
  "Bayar Sebagian": C.warning,
  "Belum Bayar": C.critical,
}

const PETALS = 13

/** Meteran setengah lingkaran: kelopak terisi = persentase unit lunas; rincian tiap status di bawahnya. */
export function PaymentGauge({ parts }: { parts: { label: string; value: number }[] }) {
  // Animasi masuk dimulai saat kartu terlihat, bukan saat halaman dimuat (kartunya di bawah layar awal).
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const gid = useId()
  useEffect(() => {
    if (!box.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  const total = parts.reduce((s, p) => s + p.value, 0)
  if (total === 0) return <EmptyState icon={Wallet} title="Belum ada unit" hint="Tidak ada unit masuk di periode ini" className="py-6" />
  const paid = parts.find((p) => p.label === "Lunas")?.value ?? 0
  const pct = Math.round((paid / total) * 100)
  const filled = (paid / total) * PETALS
  return (
    <div ref={box} className="flex h-full flex-col justify-between gap-5">
      <div className="relative mx-auto w-full max-w-[300px]">
        <svg viewBox="0 0 260 140" className="w-full" role="img" aria-label={`${pct}% lunas, ${paid} dari ${total} unit`}>
          {/* Tiap kelopak: hijau pekat di pangkal, memudar terang ke ujung luar */}
          <radialGradient id={gid} gradientUnits="userSpaceOnUse" cx="130" cy="130" r="124">
            <stop offset="0.64" stopColor={STATUS.Lunas} />
            <stop offset="1" style={{ stopColor: `color-mix(in srgb, ${STATUS.Lunas}, #fff 58%)` }} />
          </radialGradient>
          {Array.from({ length: PETALS }, (_, i) => {
            const a = Math.PI * (1 - i / (PETALS - 1))
            const at = (r: number) => [(130 + r * Math.cos(a)).toFixed(2), (130 - r * Math.sin(a)).toFixed(2)]
            const [x1, y1] = at(89)
            const [x2, y2] = at(115)
            const on = seen ? Math.min(1, Math.max(0, filled - i)) : 0 // kelopak terakhir bisa terisi sebagian
            const line = { x1, y1, x2, y2, strokeWidth: 18, strokeLinecap: "round" as const }
            return (
              <g key={i}>
                <line {...line} stroke={C.grid} />
                <line {...line} stroke={`url(#${gid})`} className="transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: on, transitionDelay: `${i * 50}ms` }} />
              </g>
            )
          })}
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-medium text-[#067647]">Lunas</span>
          <p className="mt-1 text-4xl font-semibold leading-none tabular-nums tracking-tight text-[#181D27]"><CountUp text={`${seen ? pct : 0}%`} duration={900} /></p>
        </div>
      </div>
      <div className="space-y-3">
        {parts.map((p) => (
          <div key={p.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium text-[#414651]">{p.label}</span>
              <span className="text-xs text-[#98A2B3]"><span className="font-semibold tabular-nums text-[#181D27]">{p.value.toLocaleString("id-ID")}</span> unit</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full" style={{ background: `color-mix(in srgb, ${STATUS[p.label]} 12%, transparent)` }}>
              <div className="h-full rounded-full transition-[width] duration-[900ms] ease-out motion-reduce:transition-none" style={{ width: seen ? `${(p.value / total) * 100}%` : 0, background: STATUS[p.label] }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Merek mobil: ranked bars with brand logo ---------- */

// Full-colour logos for every brand carBrand() can return (car-logos-dataset on jsDelivr).
const logoUrl = (brand: string) =>
  `https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/thumb/${brand.toLowerCase().replace(/\s+/g, "-")}.png`

function BrandLogo({ brand }: { brand: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/5 bg-[#fff]">
      {brand !== "Lainnya" && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl(brand)} alt={`Logo ${brand}`} width={20} height={20} className="h-5 w-5 object-contain" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="text-xs font-bold text-[#717680]">{brand === "Lainnya" ? "•••" : brand.slice(0, 1)}</span>
      )}
    </span>
  )
}

export function BrandBars({ data }: { data: { brand: string; count: number }[] }) {
  if (data.length === 0) return <EmptyState icon={Car} title="Belum ada unit" hint="Tidak ada unit masuk di periode ini" className="py-6" />
  const max = Math.max(...data.map((b) => b.count))
  const total = data.reduce((s, b) => s + b.count, 0)
  const colors = brandColors(data.map((b) => b.brand))
  return (
    <div className={`flex h-full flex-col gap-3.5 ${data.length >= 5 ? "justify-between" : ""}`}>
      {data.map((b) => (
        <div key={b.brand} className="flex items-center gap-3">
          <BrandLogo brand={b.brand} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-sm font-medium text-[#414651]">{b.brand}</span>
              <span className="shrink-0 text-xs tabular-nums text-[#98A2B3]">
                <span className="font-semibold text-[#181D27]">{b.count.toLocaleString("id-ID")}</span> · {Math.round((b.count / total) * 100)}%
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full" style={{ background: `color-mix(in srgb, ${colors[b.brand]} 12%, transparent)` }}>
              <div className="h-full rounded-full" style={{ width: `${(b.count / max) * 100}%`, background: colors[b.brand] }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Kalender kesibukan: dot calendar, dot area ∝ cars in ---------- */

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
const WEEKDAYS_LONG = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

export function BusyCalendar({ year, month, counts }: { year: number; month: number; counts: number[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const lead = (new Date(year, month, 1).getDay() + 6) % 7 // Monday-first
  const prevDays = new Date(year, month, 0).getDate()
  const cells = Math.ceil((lead + daysInMonth) / 7) * 7
  const max = Math.max(1, ...counts)
  const MAXD = 30 // px diameter of the busiest day

  // busiest weekday by average, busiest date
  const sums = Array(7).fill(0), n = Array(7).fill(0)
  counts.slice(0, daysInMonth).forEach((c, i) => { const w = (lead + i) % 7; sums[w] += c; n[w]++ })
  const avg = sums.map((s, i) => (n[i] ? s / n[i] : 0))
  const topWeekday = avg.indexOf(Math.max(...avg))
  const topDate = counts.indexOf(max) + 1

  return (
    <div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full px-2.5 py-1" style={CHIP}>
          Hari tersibuk: <b className="font-semibold">{WEEKDAYS_LONG[topWeekday]}</b>
        </span>
        <span className="rounded-full px-2.5 py-1" style={CHIP}>
          Tanggal teramai: <b className="font-semibold">{topDate} {MONTHS_ID[month]}</b> ({max} mobil)
        </span>
      </div>

      <div className="relative mt-4 grid grid-cols-7 gap-y-1" onMouseLeave={() => setHover(null)}>
        {WEEKDAYS.map((w) => (
          <span key={w} className="pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-[#98A2B3]">{w}</span>
        ))}
        {Array.from({ length: cells }, (_, i) => {
          const day = i - lead + 1
          const inMonth = day >= 1 && day <= daysInMonth
          if (!inMonth) {
            const label = day < 1 ? prevDays + day : day - daysInMonth
            return <span key={i} className="flex h-10 items-center justify-center text-xs tabular-nums text-[#D0D5DD]">{label}</span>
          }
          const c = counts[day - 1] ?? 0
          const d = c === 0 ? 5 : Math.max(8, Math.sqrt(c / max) * MAXD)
          const active = hover === day
          return (
            <button
              key={i}
              type="button"
              className="relative flex h-10 items-center justify-center outline-none"
              onMouseEnter={() => setHover(day)}
              onFocus={() => setHover(day)}
              onBlur={() => setHover(null)}
              aria-label={`${day} ${MONTHS_ID[month]}: ${c} mobil masuk`}
            >
              <span
                className="rounded-full transition-transform"
                style={{
                  width: d,
                  height: d,
                  transform: active ? "scale(1.15)" : undefined,
                  background: c === 0 ? "var(--chart-empty)" : `radial-gradient(circle at 35% 30%, ${C.s1Top}, ${C.s1})`,
                  opacity: c === 0 ? 1 : 0.45 + 0.55 * (c / max),
                }}
              />
              {active && (
                <span className="glass-strong pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-full border border-white/80 px-2.5 py-1 text-xs">
                  <span className="text-[#717680]">{WEEKDAYS[(lead + day - 1) % 7]}, {day} {MONTHS_ID[month]} · </span>
                  <span className="font-semibold text-[#181D27]">{c} mobil</span>
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-[#98A2B3]">
        Sepi
        {[0, 0.34, 0.67, 1].map((t) => {
          const d = t === 0 ? 5 : Math.max(8, Math.sqrt(t) * 16)
          return <span key={t} className="rounded-full" style={{ width: d, height: d, background: t === 0 ? "var(--chart-empty)" : C.s1, opacity: t === 0 ? 1 : 0.45 + 0.55 * t }} />
        })}
        Ramai
      </div>
    </div>
  )
}
