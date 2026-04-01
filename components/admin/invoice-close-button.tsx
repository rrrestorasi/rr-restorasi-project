"use client"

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
      className="flex items-center gap-1.5 text-sm text-[#717680] hover:text-[#181D27]"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5M12 5l-7 7 7 7" />
      </svg>
      Tutup
    </button>
  )
}
