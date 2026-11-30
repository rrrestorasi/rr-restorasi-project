"use client"

import { useTransition } from "react"
import { deleteReceiptAction } from "@/app/actions/receipts"

export function ReceiptDeleteButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => {
        if (!confirm("Hapus tanda terima ini?")) return
        startTransition(async () => {
          const r = await deleteReceiptAction(id)
          if (!r.success) alert(r.error)
        })
      }}
      className="text-sm font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
    >
      {isPending ? "Menghapus..." : "Hapus"}
    </button>
  )
}
