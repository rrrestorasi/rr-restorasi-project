"use client"

export default function TVError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-6 text-center"
      style={{ background: "#0A0D11" }}
    >
      <p className="text-2xl font-bold text-red-400">Gagal Memuat Data</p>
      <p className="text-base" style={{ color: "#717680" }}>
        Koneksi ke server gagal. Halaman akan otomatis mencoba kembali.
      </p>
      <button
        onClick={reset}
        className="rounded-lg px-6 py-3 text-base font-semibold text-white transition-opacity hover:opacity-80"
        style={{ background: "#22262F" }}
      >
        Coba Lagi
      </button>
    </div>
  )
}
