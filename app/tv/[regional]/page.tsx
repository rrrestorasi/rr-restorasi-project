import { getPublicUnits } from "@/lib/db/public-units"
import { applyCarryOverFilter } from "@/lib/carry-over"
import { TVDisplay } from "@/components/tv/tv-display"
import { notFound } from "next/navigation"
import type { Regional } from "@prisma/client"
import type { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

const VALID_REGIONALS = ["JKT", "SBY", "BALI"] as const
const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

export default async function TVPage({
  params,
}: {
  params: Promise<{ regional: string }>
}) {
  const { regional: regionalParam } = await params
  const regional = regionalParam.toUpperCase()

  if (!VALID_REGIONALS.includes(regional as Regional)) notFound()

  const allUnits = await getPublicUnits(regional as Regional)
  const units = applyCarryOverFilter(allUnits)

  return (
    <TVDisplay
      units={units}
      regional={regional}
      regionalLabel={REGIONAL_LABEL[regional] ?? regional}
    />
  )
}
