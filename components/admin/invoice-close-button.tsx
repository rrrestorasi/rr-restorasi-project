"use client"

import { ArrowLeft } from "lucide-react"
import { backBtnClass } from "@/components/admin/back-button"

export function InvoiceCloseButton({ fallbackHref }: { fallbackHref: string }) {
  function handleClick() {
    // If opened in a new tab (has opener) or no history to go back to, close the tab
    if (window.opener || window.history.length <= 1) {
      window.close()
    } else {
      window.location.href = fallbackHref
    }
  }

  return (
    <button
      onClick={handleClick}
      className={backBtnClass}
    >
      <ArrowLeft size={16} />
      Tutup
    </button>
  )
}
