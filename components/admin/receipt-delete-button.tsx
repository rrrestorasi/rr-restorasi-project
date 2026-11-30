"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteReceiptAction } from "@/app/actions/receipts"
import { IconTrash } from "@/components/admin/unit-table"

export function ReceiptDeleteButton({ id }: { id: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      title="Hapus tanda terima"
      aria-label="Hapus tanda terima"
      onClick={() => {
        if (!confirm("Hapus tanda terima ini?")) return
        startTransition(async () => {
          const r = await deleteReceiptAction(id)
          if (!r.success) alert(r.error)
          else router.refresh()
        })
      }}
      className="rounded-full p-1.5 text-[#717680] hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
    >
      <IconTrash />
    </button>
  )
}
