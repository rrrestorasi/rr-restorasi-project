import Link from "next/link"
import { requireAuth } from "@/lib/session"
import { scopedRegional } from "@/lib/permissions"
import { getDashboardStats } from "@/lib/db/analytics"
import { RegionalTable } from "@/components/admin/regional-table"

export default async function DashboardPage() {
  const session = await requireAuth()
  const regional = scopedRegional(session)
  const stats = await getDashboardStats(regional)
  const isSuperAdmin = session.user.role === "SUPER_ADMIN"

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Dashboard</h1>
        <p className="mt-1 text-base text-[#535862]">Manage keseluruhan data customer</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard label="Total Unit" value={stats.total} icon="car" href="/admin/units" />
        <StatCard label="Dalam Proses" value={stats.pending} icon="tools" href="/admin/units?status=pending" />
        <StatCard label="Selesai" value={stats.completed} icon="check" href="/admin/units?status=completed" />
      </div>

      {/* Per-regional breakdown (Super Admin only) */}
      {isSuperAdmin && <RegionalTable data={stats.byRegional} />}
    </div>
  )
}

type IconType = "car" | "tools" | "check"

function StatCard({ label, value, icon, href }: { label: string; value: number; icon: IconType; href: string }) {
  return (
    <Link href={href} className="group block rounded-xl border border-[#E9EAEB] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#D5D7DA] bg-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.08),inset_0px_-2px_0px_rgba(10,13,18,0.05)]">
            <StatIcon type={icon} />
          </div>
          <p className="text-base font-semibold text-[#181D27]">{label}</p>
        </div>
        <svg
          width="16" height="16" viewBox="0 0 16 16" fill="none"
          className="shrink-0 text-[#A4A7AE] transition-transform group-hover:translate-x-0.5"
        >
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="mt-5 text-[36px] font-semibold leading-[44px] tracking-tight text-[#181D27]">
        {value}
      </p>
    </Link>
  )
}

function StatIcon({ type }: { type: IconType }) {
  if (type === "car") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 17H3V13L6 7H18L21 13V17H19M5 17C5 18.1046 5.89543 19 7 19C8.10457 19 9 18.1046 9 17M5 17C5 15.8954 5.89543 15 7 15C8.10457 15 9 15.8954 9 17M19 17C19 18.1046 18.1046 19 17 19C15.8954 19 15 18.1046 15 17M19 17C19 15.8954 18.1046 15 17 15C15.8954 15 15 15.8954 15 17M9 17H15" stroke="#414651" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  }
  if (type === "tools") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" stroke="#414651" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#414651" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 12L11 14L15 10" stroke="#414651" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
