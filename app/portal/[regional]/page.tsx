import { getPublicUnits } from "@/lib/db/public-units"
import { applyCarryOverFilter } from "@/lib/carry-over"
import { PublicUnitCard } from "@/components/public/public-unit-card"
import { notFound } from "next/navigation"
import type { Regional } from "@prisma/client"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { formatInTimeZone } from "date-fns-tz"
import { id } from "date-fns/locale"

export const dynamic = "force-dynamic"

const VALID_REGIONALS = ["JKT", "SBY", "BALI"] as const
const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}
const TIMEZONE: Record<string, string> = {
  BALI: "Asia/Makassar",
  JKT:  "Asia/Jakarta",
  SBY:  "Asia/Jakarta",
}
const TIMEZONE_LABEL: Record<string, string> = {
  BALI: "WITA",
  JKT:  "WIB",
  SBY:  "WIB",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ regional: string }>
}): Promise<Metadata> {
  const { regional: regionalParam } = await params
  const regional = regionalParam.toUpperCase()
  const label = REGIONAL_LABEL[regional] ?? regional
  return {
    title: `Status Kendaraan ${label}`,
    description: `Pantau status pengerjaan kendaraan di cabang RR Restorasi ${label} secara real-time.`,
    robots: { index: false, follow: false },
  }
}

const PAGE_SIZE = 9

// Arrow icons from reference/arrow_button/
const ArrowWhiteLeft = () => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.12646 7.99824L9 0L0 7.99824L9 16L4.12646 7.99824Z" fill="white"/>
  </svg>
)
const ArrowGreyLeft = () => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.12646 8.00176L9 16L0 8.00176L9 0L4.12646 8.00176Z" fill="#5F5F5F"/>
  </svg>
)
const ArrowWhiteRight = () => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.87354 8.00176L0 16L9 8.00176L0 0L4.87354 8.00176Z" fill="white"/>
  </svg>
)
const ArrowGreyRight = () => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.87354 8.00176L0 16L9 8.00176L0 0L4.87354 8.00176Z" fill="#5F5F5F"/>
  </svg>
)

export default async function PortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ regional: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { regional: regionalParam } = await params
  const { page: pageParam } = await searchParams
  const regional = regionalParam.toUpperCase()

  if (!VALID_REGIONALS.includes(regional as Regional)) notFound()

  const page = Math.max(1, parseInt(pageParam ?? "1") || 1)
  const allUnits = await getPublicUnits(regional as Regional)
  const filtered = applyCarryOverFilter(allUnits)

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const units = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const tz = TIMEZONE[regional] ?? "Asia/Jakarta"
  const tzLabel = TIMEZONE_LABEL[regional] ?? "WIB"
  const dateStr = (formatInTimeZone(new Date(), tz, "d MMM yyyy HH:mm", { locale: id }) + " " + tzLabel).toUpperCase()
  const regionalLow = regional.toLowerCase()

  return (
    <div
      style={{ minHeight: "100svh", background: "#0C0E12", fontFamily: "var(--font-montserrat)" }}
    >
      {/* Header */}
      <header style={{ borderBottom: "1px solid #22262F", background: "#0C0E12" }}>
        <div
          className="mx-auto flex h-[72px] items-center justify-between"
          style={{ maxWidth: 1280, padding: "0 32px" }}
        >
          {/* Ganti Cabang button */}
          <Link
            href="/"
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
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-white" style={{ lineHeight: "32px" }}>
            Status Kendaraan Cabang {REGIONAL_LABEL[regional]}
          </h1>
          <p className="text-base font-normal" style={{ color: "#B6B6B6", lineHeight: "24px" }}>
            {filtered.length} Kendaraan Ditampilkan
          </p>
          {/* Date — mobile only */}
        </div>

        {/* Grid */}
        {units.length === 0 ? (
          <div
            className="rounded-xl border py-20 text-center text-base font-medium"
            style={{ borderColor: "#22262F", color: "#5F5F5F" }}
          >
            Tidak ada kendaraan yang perlu ditampilkan hari ini.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((unit) => (
              <PublicUnitCard key={unit.id} unit={unit} regional={regionalLow} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            {/* Previous */}
            {currentPage > 1 ? (
              <Link
                href={`/portal/${regionalLow}?page=${currentPage - 1}`}
                className="flex items-center gap-2 text-sm font-semibold text-white transition-opacity hover:opacity-70"
              >
                <ArrowWhiteLeft />
                Previous
              </Link>
            ) : (
              <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#5F5F5F" }}>
                <ArrowGreyLeft />
                Previous
              </span>
            )}

            {/* Page numbers */}
            <div className="flex items-center gap-1">
              <PageNumbers current={currentPage} total={totalPages} regional={regionalLow} />
            </div>

            {/* Next */}
            {currentPage < totalPages ? (
              <Link
                href={`/portal/${regionalLow}?page=${currentPage + 1}`}
                className="flex items-center gap-2 text-sm font-semibold text-white transition-opacity hover:opacity-70"
              >
                Next
                <ArrowWhiteRight />
              </Link>
            ) : (
              <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#5F5F5F" }}>
                Next
                <ArrowGreyRight />
              </span>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function PageNumbers({
  current,
  total,
  regional,
}: {
  current: number
  total: number
  regional: string
}) {
  const pages: (number | "...")[] = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push("...")
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      pages.push(i)
    }
    if (current < total - 2) pages.push("...")
    pages.push(total)
  }

  return (
    <>
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} className="px-1 text-sm font-medium" style={{ color: "#5F5F5F" }}>
            ...
          </span>
        ) : (
          <Link
            key={p}
            href={`/portal/${regional}?page=${p}`}
            className="flex h-8 w-8 items-center justify-center rounded text-sm font-semibold transition"
            style={
              p === current
                ? { background: "#FFFFFF", color: "#0C0E12" }
                : { color: "#FFFFFF" }
            }
          >
            {p}
          </Link>
        )
      )}
    </>
  )
}
