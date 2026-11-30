import Link from "next/link"
import { Car, Wallet, Banknote, Clock, ClipboardList, ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react"
import { requireAuth } from "@/lib/session"
import { dashboardDummy as d } from "@/lib/dashboard-dummy"
import { MonthlyOmsetChart, CarsInPaceChart, PaymentSegmentBar, BrandBars } from "@/components/admin/dashboard-charts"

const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID")
const rupiahShort = (n: number) =>
  n >= 1_000_000_000
    ? `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`
    : `Rp ${Math.round(n / 1_000_000).toLocaleString("id-ID")} jt`
const pct = (now: number, prev: number) => (prev === 0 ? 0 : ((now - prev) / prev) * 100)

export default async function DashboardPage() {
  await requireAuth()

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-[#181D27]">Dashboard</h1>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
              Data contoh
            </span>
          </div>
          <p className="text-sm text-[#717680]">Ringkasan performa bengkel · {d.periodLabel}</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-md border border-[#E9EAEB] bg-white px-3 py-1.5 text-sm text-[#414651] sm:self-auto">
          <Clock size={14} className="text-[#A4A7AE]" />
          Bulan ini vs bulan lalu
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi label="Mobil masuk" icon={Car} value={`${d.carsIn.thisMonth}`} unit="unit" now={d.carsIn.thisMonth} prev={d.carsIn.lastMonth} />
        <Kpi label="Omset" icon={Wallet} value={rupiahShort(d.omset.thisMonth)} now={d.omset.thisMonth} prev={d.omset.lastMonth} />
        <Kpi label="Revenue" icon={Banknote} value={rupiahShort(d.revenue.thisMonth)} now={d.revenue.thisMonth} prev={d.revenue.lastMonth} />
        <Kpi label="Outstanding" icon={Clock} value={rupiahShort(d.outstanding.thisMonth)} now={d.outstanding.thisMonth} prev={d.outstanding.lastMonth} upIsBad />
        <Kpi label="Orders" icon={ClipboardList} value={`${d.orders.thisMonth}`} unit="pengerjaan" now={d.orders.thisMonth} prev={d.orders.lastMonth} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Omset per bulan" subtitle="12 bulan terakhir · omset = revenue + outstanding" />
          <div className="mt-3">
            <MonthlyOmsetChart data={d.monthly} />
          </div>
        </Card>
        <Card>
          <CardHeader
            title="Mobil masuk"
            subtitle="Kumulatif per hari, bulan ini vs bulan lalu"
          />
          <div className="mt-3">
            <CarsInPaceChart thisMonth={d.carsInDaily.thisMonth} lastMonth={d.carsInDaily.lastMonth} />
          </div>
        </Card>
      </div>

      {/* Orders + breakdowns */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <Card className="xl:col-span-2" flush>
          <div className="px-4 pt-4">
            <CardHeader
              title="Order terbaru"
              subtitle="Unit yang terakhir masuk"
              action={<Link href="/admin/units" className="text-sm font-semibold text-[#2563EB] hover:underline">Lihat semua</Link>}
            />
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-y border-[#F0F0F0] bg-[#FAFAFA] text-left text-xs font-medium text-[#717680]">
                  <th className="px-4 py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 font-medium">Pembayaran</th>
                  <th className="py-2 text-right font-medium">Nilai</th>
                  <th className="px-4 py-2 text-right font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {d.recentOrders.map((o) => (
                  <tr key={o.plate} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-[#181D27]">{o.owner}</p>
                      <p className="text-xs text-[#717680]">{o.car} · <span className="font-mono">{o.plate}</span></p>
                    </td>
                    <td className="py-2.5"><Status tone={o.status === "Selesai" ? "good" : "warning"}>{o.status}</Status></td>
                    <td className="py-2.5"><Status tone={o.paid === "Lunas" ? "good" : o.paid === "Sebagian" ? "warning" : "critical"}>{o.paid}</Status></td>
                    <td className="py-2.5 text-right tabular-nums text-[#181D27]">{rupiah(o.amount)}</td>
                    <td className="px-4 py-2.5 text-right text-xs text-[#717680]">{o.ago}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-3">
          <Card>
            <CardHeader title="Status pembayaran" subtitle={`${d.carsIn.thisMonth} unit bulan ini`} />
            <div className="mt-3">
              <PaymentSegmentBar parts={d.paymentStatus} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Merek mobil" subtitle="Unit masuk bulan ini" />
            <div className="mt-3">
              <BrandBars data={d.brands} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ---------- building blocks ---------- */

function Card({ children, className = "", flush }: { children: React.ReactNode; className?: string; flush?: boolean }) {
  return <div className={`rounded-lg border border-[#E9EAEB] bg-white ${flush ? "pb-1" : "p-4"} ${className}`}>{children}</div>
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

function Kpi({ label, icon: Icon, value, unit, now, prev, upIsBad }: {
  label: string; icon: LucideIcon; value: string; unit?: string; now: number; prev: number; upIsBad?: boolean
}) {
  const change = pct(now, prev)
  const up = change >= 0
  const good = upIsBad ? !up : up
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[#717680]">{label}</p>
        <Icon size={15} className="text-[#A4A7AE]" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-[#181D27]">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-[#717680]">{unit}</span>}
      </p>
      <p className="mt-1 flex items-center gap-1 text-xs">
        <span className={`inline-flex items-center font-semibold ${good ? "text-[#067647]" : "text-[#B42318]"}`}>
          {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-[#A4A7AE]">vs bulan lalu</span>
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
