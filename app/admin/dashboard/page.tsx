import Link from "next/link"
import { Car, Wallet, Banknote, Clock, ClipboardList, ArrowUpRight, ArrowDownRight, CalendarDays, type LucideIcon } from "lucide-react"
import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { getDashboardData, PERIODS, type Period } from "@/lib/db/dashboard"
import { OmsetChart, PaceChart, PaymentSegmentBar, BrandBars, Sparkline, BusyCalendar } from "@/components/admin/dashboard-charts"

const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID")
const rupiahShort = (n: number) =>
  n >= 1_000_000_000
    ? `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M`
    : `Rp ${Math.round(n / 1_000_000).toLocaleString("id-ID")} jt`
const MONTH_LABEL = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const pct = (now: number, prev: number) => (prev === 0 ? 0 : ((now - prev) / prev) * 100)
const cum = (a: number[]) => a.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], [])

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const session = await requireAuth()
  const { period: p } = await searchParams
  const period: Period = p === "week" || p === "year" ? p : "month"
  const d = await getDashboardData(period, scopedRegional(session))

  return (
    <div className="space-y-5">
      {/* Header + period filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-[#181D27]">Dashboard</h1>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[#717680]">
            <CalendarDays size={14} /> {d.periodLabel} · {d.compareLabel}
          </p>
        </div>
        <nav className="glass inline-flex self-start rounded-full border border-white/70 p-1 sm:self-auto" aria-label="Periode">
          {PERIODS.map((o) => (
            <Link
              key={o.value}
              href={`?period=${o.value}`}
              aria-current={o.value === period ? "page" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition duration-200 ${
                o.value === period ? "bg-[#181D27] text-white" : "text-[#535862] hover:bg-white/70 hover:text-[#181D27]"
              }`}
            >
              {o.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <Kpi tone="violet" label="Mobil masuk" icon={Car} value={d.carsIn.now.toLocaleString("id-ID")} unit="unit" now={d.carsIn.now} prev={d.carsIn.prev} compare={d.compareLabel} spark={cum(d.paceNow)} />
        <Kpi tone="orange" label="Omset" icon={Wallet} value={rupiahShort(d.omset.now)} now={d.omset.now} prev={d.omset.prev} compare={d.compareLabel} spark={d.series.map((s) => s.omset)} />
        <Kpi tone="rose" label="Revenue" icon={Banknote} value={rupiahShort(d.revenue.now)} now={d.revenue.now} prev={d.revenue.prev} compare={d.compareLabel} spark={d.series.map((s) => s.revenue)} />
        <Kpi tone="amber" label="Outstanding" icon={Clock} value={rupiahShort(d.outstanding.now)} now={d.outstanding.now} prev={d.outstanding.prev} compare={d.compareLabel} spark={d.series.map((s) => s.omset - s.revenue)} upIsBad />
        <Kpi tone="slate" label="Orders" icon={ClipboardList} value={d.ordersKpi.now.toLocaleString("id-ID")} unit="pengerjaan" now={d.ordersKpi.now} prev={d.ordersKpi.prev} compare={d.compareLabel} spark={d.orderSpark} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader title={d.seriesTitle} />
          <div className="mt-3"><OmsetChart data={d.series} /></div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Mobil masuk" />
          <div className="mt-3">
            <PaceChart now={d.paceNow} prev={d.pacePrev} labels={d.paceLabels} nowLabel={d.nowLabel} prevLabel={d.prevLabel} />
          </div>
        </Card>
      </div>

      {/* Orders + busy calendar */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3" flush>
          <div className="px-5 pt-5">
            <CardHeader
              title="Order terbaru"
              action={<Link href="/admin/units" className="text-sm font-semibold text-[#181D27] underline-offset-4 hover:underline">Lihat semua</Link>}
            />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] whitespace-nowrap text-sm">
              <thead>
                <tr className="border-y border-black/5 bg-white/40 text-left text-xs text-[#717680]">
                  <th className="px-5 py-2.5 font-medium">Customer</th>
                  <th className="px-3 py-2.5 font-medium">Nomor Polisi</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Pembayaran</th>
                  <th className="min-w-[120px] px-3 py-2.5 text-right font-medium">Jumlah</th>
                  <th className="px-5 py-2.5 text-right font-medium">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {d.recentOrders.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-[#98A2B3]">Belum ada unit</td></tr>
                )}
                {d.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[11px] font-bold text-[#475467]">
                          {o.owner.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <Link href={`/admin/units/${o.id}`} className="font-medium text-[#181D27] hover:underline">{o.owner}</Link>
                          <p className="text-xs text-[#717680]">{o.car}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-mono text-[#414651]">{o.plate}</td>
                    <td className="px-3 py-3.5"><Status tone={o.status === "Selesai" ? "good" : "warning"}>{o.status}</Status></td>
                    <td className="px-3 py-3.5"><Status tone={o.paid === "Lunas" ? "good" : o.paid === "Sebagian" ? "warning" : "critical"}>{o.paid}</Status></td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-[#181D27]">{rupiah(o.amount)}</td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#717680]">{o.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title={`Kalender kesibukan · ${MONTH_LABEL[d.calendar.month]} ${d.calendar.year}`} />
          <div className="mt-4"><BusyCalendar {...d.calendar} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Status pembayaran" />
          <div className="mt-4"><PaymentSegmentBar parts={d.paymentStatus} /></div>
        </Card>
        <Card>
          <CardHeader title="Merek mobil" />
          <div className="mt-4"><BrandBars data={d.brands} /></div>
        </Card>
      </div>
    </div>
  )
}

/* ---------- building blocks ---------- */

function Card({ children, className = "", flush }: { children: React.ReactNode; className?: string; flush?: boolean }) {
  return <div className={`glass rounded-lg border border-white/70 ${flush ? "pb-2" : "p-5"} ${className}`}>{children}</div>
}

function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold text-[#181D27]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[#717680]">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

const TONES = {
  violet: { bg: "#EEEBFC", fg: "#6250d6" },
  orange: { bg: "#FDEDE6", fg: "#c2501f" },
  rose: { bg: "#FCEAF1", fg: "#c0436f" },
  amber: { bg: "#FDF3DC", fg: "#a36b00" },
  slate: { bg: "#F2F4F7", fg: "#475467" },
}

function Kpi({ tone, label, icon: Icon, value, unit, now, prev, compare, spark, upIsBad }: {
  tone: keyof typeof TONES; label: string; icon: LucideIcon; value: string; unit?: string; now: number; prev: number; compare: string; spark: number[]; upIsBad?: boolean
}) {
  const change = pct(now, prev)
  const up = change >= 0
  const good = upIsBad ? !up : up
  return (
    <Card>
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: TONES[tone].bg, color: TONES[tone].fg }}>
          <Icon size={15} />
        </span>
        <p className="text-xs font-medium text-[#535862]">{label}</p>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-[#181D27]">
          {value}
          {unit && <span className="ml-1 text-xs font-normal text-[#717680]">{unit}</span>}
        </p>
        <div className="hidden shrink-0 2xl:block"><Sparkline values={spark} color={TONES[tone].fg} /></div>
      </div>
      <p className="mt-1.5 flex items-center gap-1.5 text-xs">
        {prev === 0 ? (
          <span className="rounded-full bg-[#F2F4F7] px-1.5 py-0.5 font-semibold text-[#475467]">{now === 0 ? "—" : "baru"}</span>
        ) : (
          <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 font-semibold ${good ? "bg-emerald-100/70 text-[#067647]" : "bg-red-100/70 text-[#B42318]"}`}>
            {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
        <span className="text-[#98A2B3]">{compare}</span>
      </p>
    </Card>
  )
}

function Status({ tone, children }: { tone: "good" | "warning" | "critical"; children: React.ReactNode }) {
  const c = { good: "#0ca30c", warning: "#fab219", critical: "#d03b3b" }[tone]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#414651]">
      <span className="h-2 w-2 rounded-full" style={{ background: c }} />
      {children}
    </span>
  )
}
