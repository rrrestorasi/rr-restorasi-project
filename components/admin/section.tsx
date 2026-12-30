/** Satu bagian halaman pengaturan: judul, keterangan, lalu isi. */
export function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-[#181D27]">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-[#717680]">{hint}</p>
      {children}
    </section>
  )
}
