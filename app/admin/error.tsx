"use client"

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-6 text-center">
      <div className="rounded-full border border-red-100 bg-red-50 p-4">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-red-500">
          <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 8v7M14 18.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-[#181D27]">Terjadi Kesalahan</h2>
        <p className="mt-1 text-sm text-[#535862]">{error.message || "Gagal memuat halaman. Coba lagi."}</p>
      </div>
      <button
        onClick={reset}
        className="rounded-lg bg-[#171717] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a]"
      >
        Coba Lagi
      </button>
    </div>
  )
}
