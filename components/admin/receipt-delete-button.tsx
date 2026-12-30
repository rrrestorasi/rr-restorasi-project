"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteReceiptAction } from "@/app/actions/receipts"
import { IconTrash } from "@/components/admin/unit-table"
import { Sheet } from "@/components/admin/sheet"
import { SlideConfirm } from "@/components/admin/slide-confirm"

type Info = { customerName: string; vehicleType: string; plateNumber: string | null }

export function ReceiptDeleteButton({ id, info }: { id: string; info: Info }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  function confirmDelete() {
    startTransition(async () => {
      const r = await deleteReceiptAction(id)
      if (!r.success) alert(r.error)
      else {
        setOpen(false)
        router.refresh()
      }
    })
  }

  return (
    <>
      <button
        disabled={isPending}
        title="Hapus tanda terima"
        aria-label="Hapus tanda terima"
        onClick={() => setOpen(true)}
        className="rounded-full p-1.5 text-[#717680] hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
      >
        <IconTrash />
      </button>
      {open && (
        <Sheet title="Hapus Tanda Terima Ini?" onClose={() => !isPending && setOpen(false)}>
              <p className="mt-1 text-sm text-[#535862]">Tanda terima akan dihapus secara permanen.</p>
              <div className="mt-4 space-y-1.5 rounded-lg bg-zinc-50 p-4 text-sm">
                {[
                  ["Customer", info.customerName],
                  ["Kendaraan", info.vehicleType],
                  ["Nopol", info.plateNumber ?? "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <span className="text-[#717680]">{k}</span>
                    <span className="truncate text-right text-[#181D27]">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-2">
                <SlideConfirm label="Geser untuk hapus" busyLabel="Menghapus..." busy={isPending} onConfirm={confirmDelete} />
                <button
                  onClick={() => setOpen(false)}
                  disabled={isPending}
                  className="w-full rounded-full py-2.5 text-sm font-medium text-[#414651] hover:bg-zinc-50 disabled:opacity-50"
                >
                  Batal
                </button>
              </div>
        </Sheet>
      )}
    </>
  )
}
