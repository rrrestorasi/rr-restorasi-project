import { findUnitByPlate } from "@/lib/db/public-units"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ plate?: string }>
}) {
  const { plate } = await searchParams

  if (plate && plate.trim().length > 0) {
    const unit = await findUnitByPlate(plate.trim())
    if (unit) {
      redirect(`/portal/${unit.regional.toLowerCase()}/${unit.id}`)
    }
  }

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-4"
      style={{ background: "#0C0E12", fontFamily: "var(--font-montserrat)" }}
    >
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
      <Link href="/" className="relative mb-8">
        <Image src="/logo.png" alt="RR Restorasi" width={124} height={32} className="brightness-0 invert" />
      </Link>

      <div className="relative w-full max-w-sm text-center">
        <p className="mb-2 text-lg font-semibold text-white">Kendaraan tidak ditemukan</p>
        <p className="mb-8 text-sm text-[#D3D3D3]">
          Nomor polisi{" "}
          <span className="font-semibold text-white">&ldquo;{plate}&rdquo;</span>{" "}
          tidak terdaftar dalam sistem kami.
        </p>
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center rounded-lg bg-[#005BDD] py-3 text-sm font-semibold text-white hover:bg-[#0050c8]"
        >
          Coba Lagi
        </Link>
        <p className="mt-4 text-xs text-[#717680]">
          Pastikan nomor polisi sudah benar, contoh: B 1234 ABC
        </p>
      </div>
    </div>
  )
}
