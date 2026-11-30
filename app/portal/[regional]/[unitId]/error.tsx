"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

export default function UnitDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const params = useParams()
  const regional = (params?.regional as string) ?? ""

  return (
    <div
      className="flex min-h-svh flex-col items-center justify-center gap-6 text-center"
      style={{ background: "#0C0E12" }}
    >
      <div
        className="rounded-full p-4"
        style={{ background: "#1A0A0A", border: "1px solid #3D1010" }}
      >
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-red-400">
          <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 8v7M14 18.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-white">Terjadi Kesalahan</h2>
        <p className="mt-1 text-sm" style={{ color: "#717680" }}>
          {error.message || "Gagal memuat detail kendaraan. Coba lagi."}
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="rounded-full px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-80"
          style={{ background: "#22262F" }}
        >
          Coba Lagi
        </button>
        {regional && (
          <Link
            href={`/portal/${regional}`}
            className="rounded-full px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ background: "#13161B", border: "1px solid #22262F", color: "#B6B6B6" }}
          >
            Kembali
          </Link>
        )}
      </div>
    </div>
  )
}
