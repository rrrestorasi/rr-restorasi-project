import type { LucideIcon } from "lucide-react"

/** Icon + message for empty lists, search misses and empty charts. */
export function EmptyState({ icon: Icon, title, hint, className = "py-10" }: { icon: LucideIcon; title: string; hint?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-center ${className}`}>
      <span className="float-soft flex h-12 w-12 items-center justify-center rounded-full border border-[#E9EAEB] bg-white/70 text-[#A4A7AE]">
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <div>
        <p className="text-sm font-semibold text-[#414651]">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-[#717680]">{hint}</p>}
      </div>
    </div>
  )
}
