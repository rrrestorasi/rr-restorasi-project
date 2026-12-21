"use client"

import { useState } from "react"

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-0.5">
    <circle cx="7" cy="7" r="7" fill="#DCFCE7" />
    <path d="M4 7l2 2 4-4" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-0.5">
    <circle cx="7" cy="7" r="7" fill="#FEE2E2" />
    <path d="M9 5L5 9M5 5l4 4" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0 mt-0.5">
    <circle cx="7" cy="7" r="7" fill="#F2F4F7" />
    <path d="M7 6v4M7 4.5v.5" stroke="#475467" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const BRAND_EXAMPLES = ["Toyota", "Honda", "Mitsubishi", "Suzuki", "Daihatsu", "Nissan", "BMW", "Mercedes-Benz", "KIA", "Hyundai"]
const MODEL_EXAMPLES = ["Avanza", "Innova", "Fortuner", "Pajero Sport", "Rush", "Xpander", "CR-V", "Civic", "Brio", "C-Class"]

function ExampleChips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className="rounded-full border border-[#E9EAEB] bg-[#F9F9F9] px-2.5 py-0.5 text-xs font-medium text-[#414651]">
          {item}
        </span>
      ))}
    </div>
  )
}

function GuideSection({ title, rules, wrong, correct, examples }: {
  title: string
  rules: string[]
  wrong: string
  correct: string
  examples: string[]
}) {
  return (
    <section className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#717680]">{title}</p>
      <div className="space-y-2">
        {rules.map((rule, i) => (
          <div key={i} className="flex items-start gap-2">
            <InfoIcon />
            <p className="text-sm text-[#414651]">{rule}</p>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-[#E9EAEB] divide-y divide-[#E9EAEB] overflow-hidden">
        <div className="flex items-start gap-2.5 px-3 py-2.5 bg-[#FEF2F2]">
          <XIcon />
          <div>
            <p className="text-xs font-semibold text-red-700 mb-0.5">Jangan</p>
            <p role="alert" className="text-sm text-red-600">{wrong}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 px-3 py-2.5 bg-[#F0FDF4]">
          <CheckIcon />
          <div>
            <p className="text-xs font-semibold text-green-700 mb-0.5">Benar</p>
            <p className="text-sm text-green-700">{correct}</p>
          </div>
        </div>
      </div>
      <ExampleChips items={examples} />
    </section>
  )
}

export function DataGuideModal() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#005BDD] underline-offset-2 hover:underline focus:outline-none"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0">
          <path d="M2 2.5A1.5 1.5 0 013.5 1h7A1.5 1.5 0 0112 2.5v9A1.5 1.5 0 0110.5 13h-7A1.5 1.5 0 012 11.5v-9z" stroke="currentColor" strokeWidth="1.2"/>
          <path d="M4.5 4.5h5M4.5 6.5h5M4.5 8.5h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        Panduan
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-8">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div className="relative flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-lg border border-[#E9EAEB] glass ">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#E9EAEB] px-6 py-4">
              <h2 className="text-base font-semibold text-[#181D27]">Panduan Pengisian Data Kendaraan</h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-1 text-[#717680] hover:bg-[#F6F6F6]">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M13.5 4.5L4.5 13.5M4.5 4.5l9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6 overflow-y-auto px-6 py-5">
              <GuideSection
                title="Merk Kendaraan"
                rules={[
                  "Tulis dengan Title Case — huruf pertama kapital.",
                  "Singkatan resmi pabrikan ditulis semua huruf kapital.",
                ]}
                wrong="TOYOTA, honda, mercedes benz"
                correct="Toyota, Honda, BMW, Mercedes-Benz, KIA"
                examples={BRAND_EXAMPLES}
              />

              <div className="border-t border-[#E9EAEB]" />

              <GuideSection
                title="Model Kendaraan"
                rules={[
                  "Gunakan nama model resmi dari pabrikan.",
                  "Jangan tambahkan tahun, varian, atau jenis transmisi.",
                ]}
                wrong="avanza 2022, INNOVA Reborn G AT"
                correct="Avanza, Innova, Pajero Sport, CR-V"
                examples={MODEL_EXAMPLES}
              />

              <div className="border-t border-[#E9EAEB]" />

              <p className="text-xs text-[#717680]">
                Konsistensi pengisian data membantu laporan dan tampilan customer portal lebih rapi dan profesional.
              </p>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-[#E9EAEB] px-6 py-4">
              <button
                onClick={() => setOpen(false)}
                className="w-full rounded-full btn-gradient py-2 text-sm font-semibold text-white"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
