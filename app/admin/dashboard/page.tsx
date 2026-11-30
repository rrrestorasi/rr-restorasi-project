import Link from "next/link"
import { Car, Wallet, Banknote, Clock, ClipboardList, ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react"
import { requireAuth } from "@/lib/session"
import { dashboardDummy as d } from "@/lib/dashboard-dummy"

const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID")
const rupiahShort = (n: number) =>
  n >= 1_000_000_000 ? `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`
  : `Rp ${Math.round(n / 1_000_000).toLocaleString("id-ID")} jt`
const pct = (now: number, prev: number) => (prev === 0 ? 0 : ((now - prev) / prev) * 100)

export default async function DashboardPage() {
  await requireAuth()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-[#181D27]">Dashboard</h1>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
              Data contoh
            </span>
          </div>
          <p className="mt-1 text-sm text-[#717680]">Ringkasan performa bengkel · {d.periodLabel}</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E9EAEB] bg-white px-3.5 py-2 text-sm font-medium text-[#414651] shadow-xs sm:self-auto">
          <Clock size={15} className="text-[#A4A7AE]" />
          Bulan ini vs bulan lalu
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Mobil Masuk" icon={Car} value={`${d.carsIn.thisMonth} unit`} now={d.carsIn.thisMonth} prev={d.carsIn.lastMonth} sub={`${d.carsIn.lastMonth} bulan lalu`} />
        <Kpi label="Omset" icon={Wallet} value={rupiahShort(d.omset.thisMonth)} now={d.omset.thisMonth} prev={d.omset.lastMonth} />
        <Kpi label="Revenue" icon={Banknote} value={rupiahShort(d.revenue.thisMonth)} now={d.revenue.thisMonth} prev={d.revenue.lastMonth} />
        <Kpi label="Outstanding" icon={Clock} value={rupiahShort(d.outstanding.thisMonth)} now={d.outstanding.thisMonth} prev={d.outstanding.lastMonth} invert />
        <Kpi label="Orders" icon={ClipboardList} value={`${d.orders.thisMonth}`} now={d.orders.thisMonth} prev={d.orders.lastMonth} sub="pengerjaan" />
      </div>

      {/* Omset chart + cars in comparison */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Omset per bulan" subtitle="12 bulan terakhir" />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-[#181D27]">{rupiahShort(d.omset.thisMonth)}</p>
              <p className="mt-1 text-sm text-[#717680]">omset {d.periodLabel}</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#535862]">
              <Legend color="#6D5DF5" label="Revenue (terbayar)" />
              <Legend color="#E4E1FD" label="Outstanding" />
            </div>
          </div>
          <OmsetChart />
        </Card>

        <Card>
          <CardHeader title="Mobil masuk" subtitle="Per minggu, bulan ini vs bulan lalu" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F5F3FF] p-3">
              <p className="text-xs text-[#6D5DF5]">Bulan ini</p>
              <p className="mt-1 text-2xl font-semibold text-[#181D27]">{d.carsIn.thisMonth}</p>
            </div>
            <div className="rounded-xl bg-[#F5F5F7] p-3">
              <p className="text-xs text-[#717680]">Bulan lalu</p>
              <p className="mt-1 text-2xl font-semibold text-[#181D27]">{d.carsIn.lastMonth}</p>
            </div>
          </div>
          <CarsInChart />
          <div className="mt-3 flex items-center gap-4 text-xs text-[#535862]">
            <Legend color="#6D5DF5" label="Bulan ini" />
            <Legend color="#D5D7DA" label="Bulan lalu" />
          </div>
        </Card>
      </div>

      {/* Recent orders + brands + payment */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Order terbaru" subtitle="Unit yang terakhir masuk" action={<Link href="/admin/units" className="text-sm font-semibold text-[#6D5DF5] hover:underline">Lihat semua</Link>} />
          <div className="-mx-5 mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#A4A7AE]">
                  <th className="px-5 pb-3">Customer</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Pembayaran</th>
                  <th className="pb-3 text-right">Nilai</th>
                  <th className="px-5 pb-3 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {d.recentOrders.map((o) => (
                  <tr key={o.plate}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F7] text-xs font-bold text-[#535862]">
                          {o.owner.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-[#181D27]">{o.owner}</p>
                          <p className="text-xs text-[#717680]">{o.car} · <span className="font-mono">{o.plate}</span></p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3"><Pill tone={o.status === "Selesai" ? "green" : "amber"}>{o.status}</Pill></td>
                    <td className="py-3"><Pill tone={o.paid === "Lunas" ? "green" : o.paid === "Sebagian" ? "violet" : "red"}>{o.paid}</Pill></td>
                    <td className="py-3 text-right font-medium text-[#181D27]">{rupiah(o.amount)}</td>
                    <td className="px-5 py-3 text-right text-xs text-[#717680]">{o.ago}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Status pembayaran" subtitle={`${d.carsIn.thisMonth} unit bulan ini`} />
            <PaymentDonut />
          </Card>
          <Card>
            <CardHeader title="Merek mobil" subtitle="Unit masuk bulan ini" />
            <BrandBars />
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ---------- building blocks ---------- */

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[#E9EAEB] bg-white p-5 shadow-[0_1px_2px_rgba(10,13,18,0.04)] ${className}`}>{children}</div>
}

function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-[#181D27]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[#717680]">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

function Kpi({ label, icon: Icon, value, now, prev, sub, invert }: {
  label: string; icon: LucideIcon; value: string; now: number; prev: number; sub?: string; invert?: boolean
}) {
  const change = pct(now, prev)
  const up = change >= 0
  const good = invert ? !up : up
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#535862]">{label}</p>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9EAEB] text-[#717680]">
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-[#181D27]">{value}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold ${good ? "bg-[#ECFDF3] text-[#067647]" : "bg-[#FEF3F2] text-[#B42318]"}`}>
          {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-xs text-[#A4A7AE]">{sub ?? "vs bulan lalu"}</span>
      </div>
    </Card>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}

function Pill({ tone, children }: { tone: "green" | "amber" | "red" | "violet"; children: React.ReactNode }) {
  const cls = {
    green: "bg-[#ECFDF3] text-[#067647]",
    amber: "bg-[#FFFAEB] text-[#B54708]",
    red: "bg-[#FEF3F2] text-[#B42318]",
    violet: "bg-[#F5F3FF] text-[#5B47D6]",
  }[tone]
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>
}

/* ---------- charts (plain CSS/SVG, no chart lib) ---------- */

function OmsetChart() {
  const max = Math.max(...d.monthly.map((m) => m.omset))
  const last = d.monthly.length - 1
  return (
    <div className="mt-6 flex h-56 items-end gap-2 sm:gap-3">
      {d.monthly.map((m, i) => (
        <div key={m.month} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className={`text-[11px] font-semibold ${i === last ? "text-[#6D5DF5]" : "text-transparent group-hover:text-[#535862]"}`}>
            {Math.round(m.omset / 1_000_000)}jt
          </span>
          <div
            className="relative w-full max-w-[36px] overflow-hidden rounded-full bg-[#E4E1FD]"
            style={{ height: `${(m.omset / max) * 100}%` }}
            title={`Omset ${rupiah(m.omset)} · Terbayar ${rupiah(m.revenue)} · Outstanding ${rupiah(m.omset - m.revenue)}`}
          >
            <div
              className={`absolute inset-x-0 bottom-0 rounded-full ${i === last ? "bg-[#6D5DF5]" : "bg-[#8B7FF7] group-hover:bg-[#6D5DF5]"}`}
              style={{ height: `${(m.revenue / m.omset) * 100}%` }}
            />
          </div>
          <span className={`text-xs ${i === last ? "font-semibold text-[#181D27]" : "text-[#A4A7AE]"}`}>{m.month}</span>
        </div>
      ))}
    </div>
  )
}

function CarsInChart() {
  const max = Math.max(...d.carsInWeekly.flatMap((w) => [w.thisMonth, w.lastMonth]))
  return (
    <div className="mt-5 flex h-40 items-end justify-between gap-3">
      {d.carsInWeekly.map((w) => (
        <div key={w.week} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <div className="flex h-full w-full items-end justify-center gap-1.5">
            <div className="w-3.5 rounded-full bg-[#D5D7DA]" style={{ height: `${(w.lastMonth / max) * 100}%` }} title={`Bulan lalu: ${w.lastMonth}`} />
            <div className="w-3.5 rounded-full bg-[#6D5DF5]" style={{ height: `${(w.thisMonth / max) * 100}%` }} title={`Bulan ini: ${w.thisMonth}`} />
          </div>
          <span className="text-xs text-[#A4A7AE]">{w.week}</span>
        </div>
      ))}
    </div>
  )
}

function PaymentDonut() {
  const total = d.paymentStatus.reduce((s, p) => s + p.value, 0)
  const r = 42
  const c = 2 * Math.PI * r
  let offset = 0
  const lunas = d.paymentStatus[0]
  return (
    <div className="mt-4 flex items-center gap-5">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          {d.paymentStatus.map((p) => {
            const len = (p.value / total) * c
            const el = (
              <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="12"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            )
            offset += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xl font-semibold text-[#181D27]">{Math.round((lunas.value / total) * 100)}%</p>
          <p className="text-[11px] text-[#717680]">Lunas</p>
        </div>
      </div>
      <div className="flex-1 space-y-2.5">
        {d.paymentStatus.map((p) => (
          <div key={p.label} className="flex items-center justify-between text-sm">
            <Legend color={p.color} label={p.label} />
            <span className="font-semibold text-[#181D27]">{p.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function BrandBars() {
  const max = Math.max(...d.brands.map((b) => b.count))
  return (
    <div className="mt-4 space-y-3">
      {d.brands.map((b) => (
        <div key={b.brand}>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#414651]">{b.brand}</span>
            <span className="font-semibold text-[#181D27]">{b.count}</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[#F0EEFE]">
            <div className="h-full rounded-full bg-[#6D5DF5]" style={{ width: `${(b.count / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
