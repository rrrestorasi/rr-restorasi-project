"use client"


interface UnitStepperProps {
  step: 1 | 2 | 3
  onStepClick?: (step: 1 | 2 | 3) => void
}

const STEPS = [
  { n: 1 as const, label: "Detail Unit", labelShort: "Detail", desc: "Data kendaraan & pemilik" },
  { n: 2 as const, label: "Daftar Pengerjaan", labelShort: "Pengerjaan", desc: "Tambah pekerjaan yang dilakukan" },
  { n: 3 as const, label: "Pembayaran", labelShort: "Bayar", desc: "Metode & status pembayaran" },
]

/** Stepper bergaya segmen: tiap langkah = bar (hijau selesai, gradien aktif, abu-abu nanti) + nomor & label. */
export function UnitStepper({ step, onStepClick }: UnitStepperProps) {
  return (
    <ol className="flex gap-2">
      {STEPS.map((s) => {
        const isActive = s.n === step
        const isDone = s.n < step
        const clickable = !!onStepClick && (isDone || isActive)
        return (
          <li key={s.n} className="flex-1">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onStepClick?.(s.n)}
              aria-current={isActive ? "step" : undefined}
              className="w-full text-left disabled:cursor-default"
            >
              <span className={`block h-1.5 rounded-full transition-colors duration-300 ${isDone ? "bg-[#17B26A]" : isActive ? "btn-gradient" : "bg-[#E9EAEB]"}`} />
              <span className="mt-2.5 flex items-center gap-2">
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${isDone ? "bg-[#17B26A] text-white" : isActive ? "bg-[#181D27] text-white" : "bg-[#E9EAEB] text-[#717680]"}`}>
                  {isDone ? (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : s.n}
                </span>
                <span className={`truncate text-xs font-semibold sm:text-sm ${isActive ? "text-[#181D27]" : isDone ? "text-[#414651]" : "text-[#A4A7AE]"}`}>
                  <span className="sm:hidden">{s.labelShort}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
              </span>
              <span className={`mt-0.5 hidden pl-7 text-xs sm:block ${isActive ? "text-[#535862]" : "text-[#A4A7AE]"}`}>{s.desc}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
