import Link from "next/link"

export default function UnitNotFound() {
  return (
    <div
      className="flex min-h-svh flex-col items-center justify-center gap-6 text-center"
      style={{ background: "#0C0E12" }}
    >
      <p className="text-6xl font-bold" style={{ color: "#22262F" }}>404</p>
      <div>
        <h1 className="text-xl font-semibold text-white">Kendaraan Tidak Ditemukan</h1>
        <p className="mt-1 text-sm" style={{ color: "#717680" }}>
          Data kendaraan tidak tersedia atau sudah tidak aktif.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-full px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-80"
        style={{ background: "#22262F", border: "1px solid #2E3340" }}
      >
        Kembali ke Beranda
      </Link>
    </div>
  )
}
