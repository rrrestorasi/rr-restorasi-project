import { CountUp, SwipeNav } from "@/components/admin/motion"
import { PERIODS } from "@/lib/db/dashboard-periods"
import { InfoTip } from "@/components/admin/info-tip"
import { EmptyState } from "@/components/admin/empty-state"
import Link from "next/link"
import { Car, CircleCheck, Wallet, Banknote, Clock, ClipboardList, ArrowUpRight, ArrowDownRight, Info, type LucideIcon } from "lucide-react"
import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { getDashboardData, endOfMonth, rupiahCompact, type Period } from "@/lib/db/dashboard"
import { PeriodPicker } from "@/components/admin/period-picker"
import { OmsetChart, PaceChart, PaymentDonut, BrandBars, Sparkline, BusyCalendar } from "@/components/admin/dashboard-charts"
import { rupiah } from "@/lib/utils/rupiah"

const MONTH_LABEL = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
const pct = (now: number, prev: number) => (prev === 0 ? 0 : ((now - prev) / prev) * 100)
const cum = (a: number[]) => a.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], [])

const ymd = (t: Date) => new Date(t.getTime() + 7 * 3600_000).toISOString().slice(0, 10) // WIB date

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ period?: string; m?: string }> }) {
  const session = await requireAuth()
  const sp = await searchParams
  const now = new Date()
  const period: Period = sp.period === "week" || sp.period === "year" ? sp.period : "month"
  const asOf = period === "month" ? endOfMonth(sp.m, now) : now
  const d = await getDashboardData(period, scopedRegional(session), asOf)

  return (
    <div className="space-y-5">
      {/* Header + period filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-[#181D27]">Dashboard</h1>
        <PeriodPicker period={period} month={ymd(asOf).slice(0, 7)} max={ymd(now).slice(0, 7)} />
      </div>

      <SwipeNav hrefs={PERIODS.map((o) => `?period=${o.value}`)} index={PERIODS.findIndex((o) => o.value === period)}>
      <div className="space-y-5">
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <Kpi tone="violet" label="Mobil Masuk" hint="Jumlah unit yang masuk bengkel (berdasarkan tanggal masuk) di periode ini." icon={Car} value={d.carsIn.now.toLocaleString("id-ID")} unit="unit" now={d.carsIn.now} prev={d.carsIn.prev} compare={d.compareLabel} spark={cum(d.paceNow)} />
        <Kpi tone="orange" label="Omset" hint="Total nilai tagihan (harga pengerjaan ± penyesuaian) dari unit yang masuk di periode ini." icon={Wallet} value={rupiahCompact(d.omset.now)} now={d.omset.now} prev={d.omset.prev} compare={d.compareLabel} spark={d.series.map((s) => s.omset)} />
        <Kpi tone="rose" label="Revenue" hint="Uang yang sudah diterima dari unit dengan tanggal keluar (estimasi) di periode ini, sampai hari ini." icon={Banknote} value={rupiahCompact(d.revenue.now)} now={d.revenue.now} prev={d.revenue.prev} compare={d.compareLabel} spark={d.series.map((s) => s.revenue)} />
        <Kpi tone="amber" label="Outstanding" hint="Sisa tagihan yang belum dibayar dari unit yang masuk di periode ini (omset − sudah dibayar)." icon={Clock} value={rupiahCompact(d.outstanding.now)} now={d.outstanding.now} prev={d.outstanding.prev} compare={d.compareLabel} spark={d.series.map((s) => s.omset - s.paid)} upIsBad />
        <Kpi tone="slate" label="Orders" hint="Jumlah pengerjaan (task) dari unit yang masuk di periode ini." icon={ClipboardList} value={d.ordersKpi.now.toLocaleString("id-ID")} unit="pengerjaan" now={d.ordersKpi.now} prev={d.ordersKpi.prev} compare={d.compareLabel} spark={d.orderSpark} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader title={d.seriesTitle} />
          <div className="mt-3"><OmsetChart data={d.series.map((x) => ({ label: x.label, omset: x.omset, revenue: x.paid }))} /></div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Mobil Masuk" />
          <div className="mt-3">
            <PaceChart now={d.paceNow} prev={d.pacePrev} labels={d.paceLabels} nowLabel={d.nowLabel} prevLabel={d.prevLabel} />
          </div>
        </Card>
      </div>

      {/* Calendar + payment + brands */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader title={`Kalender Kesibukan · ${MONTH_LABEL[d.calendar.month]} ${d.calendar.year}`} />
          <div className="mt-4"><BusyCalendar {...d.calendar} /></div>
        </Card>
        <Card className="flex flex-col">
          <CardHeader title="Status Pembayaran" />
          <div className="mt-4 flex-1"><PaymentDonut parts={d.paymentStatus} /></div>
        </Card>
        <Card>
          <CardHeader title="Merek Mobil" />
          <div className="mt-4"><BrandBars data={d.brands} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Finished but not fully paid (all time) */}
        <Card flush className="flex flex-col">
          <div className="px-5 pb-4 pt-5">
            <CardHeader title="Selesai, Belum Lunas" action={d.unsettled.count > 0 ? <SeeAll href="/admin/units?status=completed&bayar=unsettled" /> : undefined} />
            {d.unsettled.count > 0 && (
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
                <p className="text-3xl font-semibold tabular-nums tracking-tight text-[#B42318]">{rupiah(d.unsettled.remaining)}</p>
                <p className="text-sm text-[#717680]">dari <span className="font-semibold text-[#181D27]">{d.unsettled.count} mobil</span></p>
              </div>
            )}
          </div>
          {d.unsettled.count === 0 ? (
            <EmptyState icon={CircleCheck} title="Semua mobil yang selesai sudah lunas" className="py-6" />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-black/5 border-t border-black/5">
              {d.unsettled.oldest.map((o) => (
                <OrderRow key={o.id} id={o.id} car={o.car} owner={o.owner} plate={o.plate} amount={o.remaining} date={`Est. keluar ${o.exit}`}>
                  <Status tone={o.paid === "Bayar Sebagian" ? "warning" : "critical"}>{o.paid}</Status>
                </OrderRow>
              ))}
            </ul>
          )}
        </Card>

        <Card flush className="flex flex-col">
          <div className="px-5 pb-4 pt-5">
            <CardHeader title="Order Terbaru" action={<SeeAll href="/admin/units" />} />
          </div>
          {d.recentOrders.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Belum ada order" hint="Unit yang baru masuk akan muncul di sini" />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-black/5 border-t border-black/5">
              {d.recentOrders.map((o) => (
                <OrderRow key={o.id} id={o.id} car={o.car} owner={o.owner} plate={o.plate} amount={o.amount} date={o.date}>
                  <Status tone={o.status === "Selesai" ? "good" : "warning"}>{o.status}</Status>
                  <Status tone={o.paid === "Lunas" ? "good" : o.paid === "Bayar Sebagian" ? "warning" : "critical"}>{o.paid}</Status>
                </OrderRow>
              ))}
            </ul>
          )}
        </Card>
      </div>
      </div>
      </SwipeNav>
    </div>
  )
}

/* ---------- building blocks ---------- */

function SeeAll({ href }: { href: string }) {
  return <Link href={href} className="shrink-0 text-xs font-semibold text-[#535862] underline-offset-4 hover:text-[#181D27] hover:underline">Lihat semua</Link>
}

/** Baris ringkas: kendaraan + nopol · pemilik | status | nominal + tanggal. Di HP status turun ke bawah. */
function OrderRow({ id, car, owner, plate, amount, date, children }: {
  id: string; car: string; owner: string; plate: string; amount: number; date: string; children: React.ReactNode
}) {
  return (
    <li className="flex flex-1">
      <Link href={`/admin/units/${id}`} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-5 py-2.5 hover:bg-white/50 sm:grid-cols-[minmax(0,1fr)_6.5rem_8.5rem]">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#181D27]">{car}</p>
          <p className="truncate text-xs text-[#717680]">{plate} · {owner}</p>
        </div>
        <div className="order-last col-span-2 flex gap-x-3 whitespace-nowrap sm:order-none sm:col-span-1 sm:flex-col">{children}</div>
        <div className="whitespace-nowrap text-right">
          <p className="text-sm font-semibold tabular-nums text-[#181D27]">{rupiah(amount)}</p>
          <p className="text-xs text-[#717680]">{date}</p>
        </div>
      </Link>
    </li>
  )
}

function Card({ children, className = "", flush }: { children: React.ReactNode; className?: string; flush?: boolean }) {
  return <div className={`glass spotlight rounded-lg border border-white/70 ${flush ? "pb-2" : "p-5"} ${className}`}>{children}</div>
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
  violet: { fg: "#6250d6" },
  orange: { fg: "#c2501f" },
  rose: { fg: "#c0436f" },
  amber: { fg: "#a36b00" },
  slate: { fg: "#667085" },
}

function Kpi({ tone, label, hint, icon: Icon, value, unit, now, prev, compare, spark, upIsBad }: {
  tone: keyof typeof TONES; label: string; hint: string; icon: LucideIcon; value: string; unit?: string; now: number; prev: number; compare: string; spark: number[]; upIsBad?: boolean
}) {
  const change = pct(now, prev)
  const up = change >= 0
  const good = upIsBad ? !up : up
  return (
    <Card className="relative isolate hover:z-30 focus-within:z-30">
      <span aria-hidden className="plus-corner" style={{ "--tone": TONES[tone].fg } as React.CSSProperties} />
      <div className="flex items-center gap-2">
        <span className="kpi-icon flex h-7 w-7 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${TONES[tone].fg} 13%, transparent)`, color: TONES[tone].fg }}>
          <Icon size={15} />
        </span>
        <p className="text-xs font-medium text-[#535862]">{label}</p>
        <InfoTip label={label}>
          {hint}
            <span className="mt-1 block text-[#98A2B3]">Dibanding periode lalu sampai tanggal yang sama.</span>
        </InfoTip>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        {/* Font follows the card width so the amount stays on one line. */}
        <div className="@container min-w-0 flex-1">
          <p className="whitespace-nowrap text-[clamp(1rem,15cqi,1.5rem)] font-semibold tabular-nums tracking-tight text-[#181D27]">
            <CountUp text={value} />
            {unit && <span className="ml-1 text-xs font-normal text-[#717680]">{unit}</span>}
          </p>
        </div>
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
