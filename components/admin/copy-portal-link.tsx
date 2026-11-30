"use client"

import { useState } from "react"

interface CopyPortalLinkProps {
  unitId: string
  regional: string
}

export function CopyPortalLink({ unitId, regional }: CopyPortalLinkProps) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    const url = `${window.location.origin}/portal/${regional}/${unitId}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <button
      onClick={handleCopy}
      title="Salin link status untuk customer"
      className="inline-flex w-fit shrink-0 items-center gap-2 self-start rounded-full border border-[#D5D7DA] bg-white px-3.5 py-2 text-sm font-semibold text-[#414651] hover:bg-[#F5F5F7] sm:self-auto"
    >
      {copied ? (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#17B26A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Tersalin
        </>
      ) : (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Salin Link
        </>
      )}
    </button>
  )
}
