interface UnitStepperProps {
  step: 1 | 2 | 3
  onStepClick?: (step: 1 | 2 | 3) => void
}

const STEPS = [
  { n: 1 as const, label: "Detail Unit", labelShort: "Detail", desc: "Data kendaraan & pemilik" },
  { n: 2 as const, label: "Daftar Pengerjaan", labelShort: "Pengerjaan", desc: "Tambah pekerjaan yang dilakukan" },
  { n: 3 as const, label: "Pembayaran", labelShort: "Bayar", desc: "Metode & status pembayaran" },
]

export function UnitStepper({ step, onStepClick }: UnitStepperProps) {
  return (
    <div className="relative flex items-start justify-center gap-2 sm:gap-4">
      {/* Dashed connecting line */}
      <div
        className="pointer-events-none absolute left-[16.67%] right-[16.67%] top-[11px] h-0 border-t-2 border-dashed border-[#D5D7DA]"
        aria-hidden="true"
      />

      {STEPS.map((s) => {
        const isActive = s.n === step
        const isDone = s.n < step
        const clickable = !!onStepClick && (isDone || isActive)

        const inner = (
          <>
            {/* Circle */}
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                isDone
                  ? "border-[#17B26A] bg-[#17B26A] text-white"
                  : isActive
                  ? "border-[#E9EAEB] bg-white text-[#414651]"
                  : "border-[#E9EAEB] bg-white text-[#A4A7AE]"
              }`}
            >
              {isDone ? (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                s.n
              )}
            </div>

            {/* Labels */}
            <div className="text-center">
              {/* Mobile: label pendek, tanpa deskripsi */}
              <p className={`text-xs font-semibold sm:hidden ${
                isActive ? "text-[#181D27]" : isDone ? "text-[#717680]" : "text-[#A4A7AE]"
              }`}>
                {s.labelShort}
              </p>
              {/* Desktop: label penuh + deskripsi */}
              <p className={`hidden text-sm font-semibold sm:block ${
                isActive ? "text-[#181D27]" : isDone ? "text-[#717680]" : "text-[#A4A7AE]"
              }`}>
                {s.label}
              </p>
              <p className={`mt-0.5 hidden text-sm sm:block ${
                isActive ? "text-[#535862]" : "text-[#A4A7AE]"
              }`}>
                {s.desc}
              </p>
            </div>
          </>
        )

        return clickable ? (
          <button
            key={s.n}
            onClick={() => onStepClick(s.n)}
            className="relative z-10 flex flex-1 flex-col items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3"
          >
            {inner}
          </button>
        ) : (
          <div
            key={s.n}
            className="relative z-10 flex flex-1 flex-col items-center gap-2 sm:gap-3"
          >
            {inner}
          </div>
        )
      })}
    </div>
  )
}
