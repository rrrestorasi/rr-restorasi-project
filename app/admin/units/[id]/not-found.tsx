import Link from "next/link"

export default function UnitNotFound() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-6 text-center">
      <p className="text-6xl font-bold text-[#E9EAEB]">404</p>
      <div>
        <h1 className="text-xl font-semibold text-[#181D27]">Unit Tidak Ditemukan</h1>
        <p className="mt-1 text-sm text-[#535862]">
          Data kendaraan tidak ada atau sudah dihapus.
        </p>
      </div>
      <Link
        href="/admin/units"
        className="rounded-lg border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] shadow-xs hover:bg-zinc-50"
      >
        Kembali ke Daftar Unit
      </Link>
    </div>
  )
}
