"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { Car, Package } from "lucide-react"
import { createReceiptAction } from "@/app/actions/receipts"

const REGIONALS = [
  { value: "JKT", label: "Jakarta" },
  { value: "SBY", label: "Surabaya" },
  { value: "BALI", label: "Bali" },
]

export function ReceiptForm({ isSuperAdmin, defaultRegional }: { isSuperAdmin: boolean; defaultRegional?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [type, setType] = useState<"UNIT" | "BARANG">("UNIT")
  const [photoUrls, setPhotoUrls] = useState<string[]>([])
  const [uploading, setUploading] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)

  async function uploadFiles(files: FileList) {
    for (const file of Array.from(files)) {
      setUploading((n) => n + 1)
      try {
        const fd = new FormData()
        fd.append("file", file)
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`)
        const { url } = await res.json()
        setPhotoUrls((p) => [...p, url])
      } catch (e) {
        alert(`Upload ${file.name} gagal: ` + (e instanceof Error ? e.message : String(e)))
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), type, photoUrls }
    startTransition(async () => {
      const result = await createReceiptAction(data)
      if (!result.success) { alert(result.error); return }
      router.push(`/admin/receipts/${result.data.id}`)
    })
  }

  return (
    <form onSubmit={onSubmit} className="overflow-hidden rounded-lg border border-[#E9EAEB] glass ">
      <div className="space-y-8 p-6">
        {/* Jenis penerimaan */}
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[#181D27]">Jenis Penerimaan</h2>
          <div role="radiogroup" className="grid grid-cols-2 gap-3">
            {([
              { value: "UNIT", label: "Unit Mobil", desc: "Customer mengantar mobil", Icon: Car },
              { value: "BARANG", label: "Barang", desc: "Barang / part", Icon: Package },
            ] as const).map((o) => {
              const on = type === o.value
              return (
                <label
                  key={o.value}
                  className={`relative cursor-pointer rounded-xl border p-3.5 transition ${on ? "border-[#181D27] bg-white ring-2 ring-[#181D27]/10" : "border-[#D5D7DA] hover:bg-zinc-50"}`}
                >
                  <input type="radio" name="receiptType" className="sr-only" checked={on} onChange={() => setType(o.value)} />
                  <span aria-hidden className={`absolute right-3 top-3 grid h-[18px] w-[18px] place-items-center rounded-full border-2 transition ${on ? "border-[#181D27]" : "border-[#D5D7DA]"}`}>
                    <span className={`h-2 w-2 rounded-full bg-[#181D27] transition ${on ? "scale-100" : "scale-0"}`} />
                  </span>
                  <span className={`grid h-9 w-9 place-items-center rounded-lg transition ${on ? "bg-[#181D27] text-white" : "bg-zinc-100 text-[#717680]"}`}>
                    <o.Icon size={18} />
                  </span>
                  <p className="mt-2.5 text-sm font-semibold text-[#181D27]">{o.label}</p>
                  <p className="mt-0.5 text-xs text-[#717680]">{o.desc}</p>
                </label>
              )
            })}
          </div>
        </div>

        {/* Data */}
        <div className="space-y-5">
          <h2 className="text-base font-semibold text-[#181D27]">Data Customer</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nama">
              <input name="customerName" required placeholder="Budi Santoso" className={inputClass} />
            </Field>
            <Field label="Nomor HP">
              <input name="phone" type="tel" required minLength={8} placeholder="08xxxxxxxxx" className={inputClass} />
            </Field>
            <Field label={type === "UNIT" ? "Nomor Polisi" : "Nomor Polisi (opsional)"}>
              <input name="plateNumber" required={type === "UNIT"} placeholder="B 1234 ABC" className={`${inputClass} uppercase`} />
            </Field>
            <Field label="Jenis Mobil">
              <input name="vehicleType" required placeholder="Toyota Avanza" className={inputClass} />
            </Field>
            <Field label="Tanggal Terima">
              <input name="receivedDate" type="date" required defaultValue={format(new Date(), "yyyy-MM-dd")} className={inputClass} />
            </Field>
            <Field label="Regional">
              <select name="regional" defaultValue={defaultRegional ?? "JKT"} disabled={!isSuperAdmin} className={inputClass}>
                {REGIONALS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              {/* disabled select isn't submitted; server uses the admin's own regional anyway */}
              {!isSuperAdmin && <input type="hidden" name="regional" value={defaultRegional ?? "JKT"} />}
            </Field>
            {type === "BARANG" && (
              <div className="sm:col-span-2">
                <Field label="Deskripsi Barang">
                  <textarea name="itemDesc" required rows={3} placeholder="Contoh: 2 buah velg 17 inch, 1 set jok" className={inputClass} />
                </Field>
              </div>
            )}
            <div className="sm:col-span-2">
              <Field label="Catatan (opsional)">
                <textarea name="notes" rows={2} placeholder="Kondisi saat diterima, barang di dalam mobil, dll." className={inputClass} />
              </Field>
            </div>
          </div>
        </div>

        {/* Foto */}
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[#181D27]">Foto</h2>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.heic,.heif"
            multiple
            className="hidden"
            onChange={(e) => { if (e.target.files) uploadFiles(e.target.files); e.target.value = "" }}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photoUrls.map((url) => (
              <div key={url} className="relative overflow-hidden rounded-lg border border-[#E9EAEB]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="Foto" className="aspect-square w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotoUrls((p) => p.filter((u) => u !== url))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white hover:bg-black/80"
                  aria-label="Hapus foto"
                >
                  ✕
                </button>
              </div>
            ))}
            {photoUrls.length < 10 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading > 0}
                className="flex aspect-square flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D5D7DA] text-sm text-[#717680] hover:border-[#A4A7AE] hover:bg-zinc-50 disabled:opacity-60"
              >
                {uploading > 0 ? "Mengupload..." : "+ Tambah Foto"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#E9EAEB] px-6 py-4">
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-full border border-[#D5D7DA] bg-white px-4 py-2 text-sm font-semibold text-[#414651] hover:bg-zinc-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending || uploading > 0}
            className="rounded-full btn-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isPending ? "Menyimpan..." : "Simpan & Cetak"}
          </button>
        </div>
      </div>
    </form>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#414651]">{label}</label>
      {children}
    </div>
  )
}

const inputClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10 disabled:bg-zinc-50 disabled:text-[#A4A7AE]"
