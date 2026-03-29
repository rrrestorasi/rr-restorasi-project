import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-[#FAFAFA] text-center">
      <p className="text-6xl font-bold text-[#E9EAEB]">404</p>
      <div>
        <h1 className="text-xl font-semibold text-[#181D27]">Halaman Tidak Ditemukan</h1>
        <p className="mt-1 text-sm text-[#535862]">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
      </div>
      <Link
        href="/"
        className="rounded-lg border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] shadow-xs hover:bg-zinc-50"
      >
        Kembali ke Beranda
      </Link>
    </div>
  )
}
