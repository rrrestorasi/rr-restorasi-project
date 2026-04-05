"use client"

export default function InvoiceError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3F2]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D92D20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-[#181D27]">Invoice tidak dapat dimuat</h2>
        <p className="mt-1 text-sm text-[#717680]">
          Terjadi kesalahan saat memuat invoice. Coba lagi atau tutup tab ini.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-[#171717] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a]"
        >
          Coba Lagi
        </button>
        <button
          onClick={() => window.close()}
          className="rounded-lg border border-[#D5D7DA] px-4 py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50"
        >
          Tutup Tab
        </button>
      </div>
    </div>
  )
}
