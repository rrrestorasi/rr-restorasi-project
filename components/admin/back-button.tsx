import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const backBtnClass =
  "inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E9EAEB] bg-white/70 py-1.5 pl-2.5 pr-3.5 text-sm font-semibold text-[#414651] hover:bg-white hover:text-[#181D27]"

/** Pill "back" button used at the top of detail/form pages. */
export function BackButton({ href, label = "Kembali" }: { href: string; label?: string }) {
  return (
    <Link href={href} className={backBtnClass}>
      <ArrowLeft size={16} />
      {label}
    </Link>
  )
}
