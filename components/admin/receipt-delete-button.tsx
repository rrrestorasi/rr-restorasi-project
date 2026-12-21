"use client"

import { useState, useTransition } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { deleteReceiptAction } from "@/app/actions/receipts"
import { IconTrash } from "@/components/admin/unit-table"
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
      {open &&
        createPortal(
          <div
            className="pop-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={() => !isPending && setOpen(false)}
          >
            <div className="w-full max-w-sm rounded-lg border border-[#E9EAEB] bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-base font-semibold text-[#181D27]">Hapus Tanda Terima Ini?</h3>
              <p className="mt-1 text-sm text-[#535862]">Tanda terima akan dihapus secara permanen.</p>
              <div className="mt-4 space-y-1.5 rounded-lg bg-[#F9FAFB] p-4 text-sm">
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
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
