import { getPublicUnitById } from "@/lib/db/public-units"
import { PublicTaskItem } from "@/components/public/public-task-item"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { formatInTimeZone } from "date-fns-tz"

export const dynamic = "force-dynamic"

const REGIONAL_LABEL: Record<string, string> = {
  jkt: "Jakarta",
  sby: "Surabaya",
  bali: "Bali",
}

const TIMEZONE: Record<string, string> = {
  jkt: "Asia/Jakarta",
  sby: "Asia/Jakarta",
  bali: "Asia/Makassar",
}

const TIMEZONE_LABEL: Record<string, string> = {
  jkt: "WIB",
  sby: "WIB",
  bali: "WITA",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ regional: string; unitId: string }>
}): Promise<Metadata> {
  const { unitId, regional } = await params
  const unit = await getPublicUnitById(unitId)
  if (!unit) return { title: "Kendaraan Tidak Ditemukan" }
  const label = REGIONAL_LABEL[regional.toLowerCase()] ?? regional.toUpperCase()
  return {
    title: `${unit.unitBrand} ${unit.unitModel} — ${label}`,
    description: `Detail pengerjaan ${unit.unitBrand} ${unit.unitModel} di cabang RR Restorasi ${label}.`,
    robots: { index: false, follow: false },
  }
}

// Arrow icons
const ArrowWhiteLeft = () => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.12646 7.99824L9 0L0 7.99824L9 16L4.12646 7.99824Z" fill="white" />
  </svg>
)

// Breadcrumb separator: down chevron rotated -90deg = pointing right
const BreadcrumbSeparator = () => (
  <svg
    width="16"
    height="9"
    viewBox="0 0 16 9"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ transform: "rotate(-90deg)", flexShrink: 0 }}
  >
    <path d="M7.99824 4.87354L0 0L7.99824 9L16 0L7.99824 4.87354Z" fill="white" />
  </svg>
)

export default async function PublicUnitDetailPage({
  params,
}: {
  params: Promise<{ regional: string; unitId: string }>
}) {
  const { regional, unitId } = await params
  const unit = await getPublicUnitById(unitId)
  if (!unit) notFound()

  const completedCount = unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length
  const isCompleted = unit.overallStatus === "COMPLETED"
  const pct = unit.tasks.length > 0 ? (completedCount / unit.tasks.length) * 100 : 0
  const regionLabel = REGIONAL_LABEL[regional.toLowerCase()] ?? regional.toUpperCase()
  const tz = TIMEZONE[regional.toLowerCase()] ?? "Asia/Jakarta"
  const tzLabel = TIMEZONE_LABEL[regional.toLowerCase()] ?? "WIB"
  const dateStr = (formatInTimeZone(new Date(), tz, "d MMM yyyy HH:mm", { locale: id }) + " " + tzLabel).toUpperCase()

  return (
    <div
      style={{ minHeight: "100svh", background: "#0C0E12", fontFamily: "var(--font-montserrat)" }}
    >
      {/* Header — same as dashboard */}
      <header style={{ borderBottom: "1px solid #22262F", background: "#0C0E12" }}>
        <div
          className="relative mx-auto flex h-[72px] items-center justify-between"
          style={{ maxWidth: 1280, padding: "0 32px" }}
        >
          <Link
            href={`/portal/${regional}`}
            className="flex items-center gap-3 rounded-[6px] px-3 py-2 transition-opacity hover:opacity-80"
            style={{ background: "#22262F" }}
          >
            <ArrowWhiteLeft />
            <span className="hidden text-base font-semibold uppercase text-white md:inline">Ganti Cabang</span>
          </Link>

          {/* Logo + date below (mobile) — centered */}
          <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
            <Image
              src="/logo.png"
              alt="RR Restorasi"
              width={156}
              height={40}
              className="brightness-0 invert"
              priority
            />
            <p className="text-xs font-medium text-white md:hidden">{dateStr}</p>
          </div>

          {/* Date — desktop only, right side */}
          <p className="hidden text-sm font-medium text-white md:block">{dateStr}</p>
        </div>
      </header>

      {/* Main */}
      <main
        className="mx-auto flex flex-col gap-8"
        style={{ maxWidth: 1280, padding: "48px 32px 96px" }}
      >
        {/* Page header */}
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold text-white" style={{ lineHeight: "32px" }}>
            Status Kendaraan Cabang {regionLabel}
          </h1>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <Link
              href={`/portal/${regional}`}
              className="text-sm font-semibold uppercase transition-opacity hover:opacity-70"
              style={{ color: "#717680", lineHeight: "20px" }}
            >
              Dashboard
            </Link>
            <BreadcrumbSeparator />
            <span className="text-sm font-semibold uppercase text-white" style={{ lineHeight: "20px" }}>
              Detail
            </span>
          </div>
        </div>

        {/* Unit info card — full width */}
        <div
          className="flex flex-col gap-0.5 overflow-hidden rounded-xl border"
          style={{ background: "#13161B", borderColor: "#22262F", boxShadow: "0px 1px 2px rgba(10,13,18,0.05)" }}
        >
          {/* Heading */}
          <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-3">
            <div>
              <p className="text-base font-semibold uppercase text-white" style={{ lineHeight: "24px" }}>
                {unit.unitBrand} {unit.unitModel}
              </p>
              <p className="text-sm font-medium" style={{ color: "#94979C", lineHeight: "20px" }}>
                Est. {format(new Date(unit.estimatedExit), "d MMMM yyyy", { locale: id }).toUpperCase()}
              </p>
            </div>
            <span
              className="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium"
              style={
                isCompleted
                  ? { background: "#053321", border: "1px solid #085D3A", color: "#75E0A7" }
                  : { background: "#4E1D09", border: "1px solid #93370D", color: "#FEC84B" }
              }
            >
              {isCompleted ? "Selesai" : "Proses"}
            </span>
          </div>

          {/* Progress content */}
          <div
            className="flex flex-col gap-2 rounded-xl border px-5 py-4"
            style={{ background: "#0C0E12", borderColor: "#22262F", boxShadow: "0px 1px 2px rgba(10,13,18,0.05)" }}
          >
            <div className="relative h-2 w-full overflow-hidden rounded-full" style={{ background: "#232826" }}>
              <div
                className="absolute left-0 top-0 h-2 rounded-full"
                style={{ background: "#17B26A", width: `${pct}%` }}
              />
            </div>
            <p className="text-xs font-medium uppercase" style={{ color: "#C5C4C4", lineHeight: "18px" }}>
              {completedCount}/{unit.tasks.length} Pengerjaan Selesai
            </p>
          </div>
        </div>

        {/* Detail Pengerjaan section */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold uppercase text-white" style={{ lineHeight: "28px" }}>
            Detail Pengerjaan
          </h2>

          {unit.tasks.length === 0 ? (
            <p className="text-sm font-medium" style={{ color: "#5F5F5F" }}>
              Belum ada pengerjaan tercatat.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {unit.tasks.map((task) => (
                <PublicTaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs font-medium uppercase tracking-wider" style={{ color: "#22262F" }}>
          RR Restorasi — Portal Transparansi Pelanggan
        </p>
      </main>
    </div>
  )
}
