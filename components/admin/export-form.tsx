"use client"

import { useState } from "react"

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
]

const REGIONALS = [
  { value: "", label: "Semua Cabang" },
  { value: "JKT", label: "Jakarta" },
  { value: "SBY", label: "Surabaya" },
  { value: "BALI", label: "Bali" },
]

export function ExportForm() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [regional, setRegional] = useState("")

  const currentYear = now.getFullYear()
  const years = Array.from({ length: 3 }, (_, i) => currentYear - i)

  function handleDownload() {
    const params = new URLSearchParams({
      year: String(year),
      ...(month > 0 ? { month: String(month) } : {}),
      ...(regional ? { regional } : {}),
    })
    window.location.href = `/api/export/csv?${params.toString()}`
  }

  return (
    <div className="space-y-5 rounded-xl border border-[#E9EAEB] bg-white p-6 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">Tahun</label>
          <div className="relative">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={selectClass}
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <Chevron />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">Bulan</label>
          <div className="relative">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className={selectClass}
            >
              <option value={0}>Semua Bulan</option>
              {MONTHS.map((name, i) => (
                <option key={i + 1} value={i + 1}>{name}</option>
              ))}
            </select>
            <Chevron />
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#414651]">Cabang</label>
        <div className="relative">
          <select
            value={regional}
            onChange={(e) => setRegional(e.target.value)}
            className={selectClass}
          >
            {REGIONALS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <Chevron />
        </div>
      </div>

      <div className="rounded-lg border border-[#E9EAEB] bg-[#FAFAFA] p-3 text-xs text-[#717680]">
        <p className="mb-1 font-semibold text-[#414651]">Kolom yang di-export:</p>
        <p>ID · Nama Pemilik · No. HP · Nopol · Merk · Model · Cabang · Tgl Masuk · Est. Keluar · Status · Total Task · Pending · Selesai</p>
      </div>

      <button
        onClick={handleDownload}
        className="w-full rounded-lg bg-[#171717] py-2.5 text-sm font-semibold text-white shadow-[0px_1px_2px_rgba(10,13,18,0.05),inset_0px_0px_0px_1px_rgba(10,13,18,0.18),inset_0px_-2px_0px_rgba(10,13,18,0.05)] hover:bg-[#2a2a2a]"
      >
        Download CSV
      </button>
    </div>
  )
}

function Chevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A4A7AE]"
      width="16" height="16" viewBox="0 0 16 16" fill="none"
    >
      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const selectClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-base text-[#181D27] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
