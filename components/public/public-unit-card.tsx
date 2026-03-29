import Link from "next/link"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import type { PublicUnit } from "@/types"

const ArrowWhiteRight = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M4.87354 8.00176L0 16L9 8.00176L0 0L4.87354 8.00176Z" fill="white"/>
  </svg>
)

interface PublicUnitCardProps {
  unit: PublicUnit
  regional: string
}

export function PublicUnitCard({ unit, regional }: PublicUnitCardProps) {
  const completedCount = unit.tasks.filter((t) => t.taskStatus === "COMPLETED").length
  const isCompleted = unit.overallStatus === "COMPLETED"
  const pct = unit.tasks.length > 0 ? (completedCount / unit.tasks.length) * 100 : 0

  return (
    <div
      className="flex flex-col gap-0.5 overflow-hidden rounded-xl border border-[#22262F]"
      style={{
        background: "#13161B",
        boxShadow: "0px 1px 2px rgba(10,13,18,0.05)",
        fontFamily: "var(--font-montserrat)",
      }}
    >
      {/* Heading wrapper */}
      <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-3">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold uppercase text-white" style={{ lineHeight: "24px" }}>
            {unit.unitBrand} {unit.unitModel}
          </p>
          <p className="text-sm font-medium" data-testid="plate-number" style={{ color: "#94979C", lineHeight: "20px" }}>
            {unit.maskedPlateNumber}
          </p>
        </div>
        <span
          className="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium"
          aria-label={`Status: ${isCompleted ? "Selesai" : "Dalam Proses"}`}
          style={
            isCompleted
              ? { background: "#053321", border: "1px solid #085D3A", color: "#75E0A7" }
              : { background: "#4E1D09", border: "1px solid #93370D", color: "#FEC84B" }
          }
        >
          {isCompleted ? "Selesai" : "Proses"}
        </span>
      </div>

      {/* Content section */}
      <div
        className="flex flex-col gap-5 rounded-xl border border-[#22262F] px-5 py-4"
        style={{ background: "#0C0E12", boxShadow: "0px 1px 2px rgba(10,13,18,0.05)" }}
      >
        {/* Progress bar + estimasi */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase text-white" style={{ lineHeight: "18px" }}>
            Estimasi {format(new Date(unit.estimatedExit), "d MMMM yyyy", { locale: id })}
          </p>
          <div
            className="relative h-2 w-full overflow-hidden rounded-full"
            style={{ background: "#232826" }}
            role="progressbar"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={unit.tasks.length}
            aria-label={`Progress: ${completedCount} dari ${unit.tasks.length} pengerjaan selesai`}
          >
            <div
              className="absolute left-0 top-0 h-2 rounded-full"
              style={{ background: "#17B26A", width: `${pct}%` }}
            />
          </div>
          <p className="text-xs font-medium uppercase" style={{ color: "#C5C4C4", lineHeight: "18px" }}>
            {completedCount}/{unit.tasks.length} Pengerjaan Selesai
          </p>
        </div>

        {/* Lihat Detail */}
        <Link
          href={`/portal/${regional}/${unit.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold uppercase text-white transition-opacity hover:opacity-70"
          aria-label={`Lihat detail ${unit.unitBrand} ${unit.unitModel}`}
        >
          Lihat Detail
          <ArrowWhiteRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
