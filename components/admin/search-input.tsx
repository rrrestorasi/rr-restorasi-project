"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"

/** URL-driven search box (?q=), debounced, resets pagination. */
export function SearchInput({ placeholder }: { placeholder: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const current = params.get("q") ?? ""
  const [value, setValue] = useState(current)

  useEffect(() => {
    if (value.trim() === current) return
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString())
      if (value.trim()) next.set("q", value.trim())
      else next.delete("q")
      next.delete("page")
      const qs = next.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }, 300)
    return () => clearTimeout(t)
  }, [value, current, params, pathname, router])

  return (
    <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-full border border-[#E9EAEB] bg-white/80 py-2 pl-9 pr-8 text-sm text-[#181D27] placeholder:text-[#98A2B3] focus:border-[#D0D5DD] focus:outline-none focus:ring-2 focus:ring-[#181D27]/10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Hapus pencarian"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#A4A7AE] hover:text-[#414651]"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
