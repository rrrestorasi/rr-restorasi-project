"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

const SERVICES = [
  { name: "Water Transfer Repaint", image: "/services/water_transfer_repaint.webp" },
  { name: "LCD Sunburn", image: "/services/lcd_sunburn.webp" },
  { name: "Repair Cover Sunroof", image: "/services/repair_cover_sunroof.webp" },
  { name: "Retrim Jok", image: "/services/retrim_jok.webp" },
  { name: "Speedometer", image: "/services/speedometer.webp" },
  { name: "Reikon Tombol", image: "/services/reicon_tombol.webp" },
  { name: "Sunshade", image: "/services/sunshade.webp" },
  { name: "Retrim Dashboard", image: "/services/retrim_dashboard.webp" },
]

const CAROUSEL_ITEMS = [...SERVICES, ...SERVICES]

const REGIONALS = [
  { value: "jkt", label: "Jakarta" },
  { value: "sby", label: "Surabaya" },
  { value: "bali", label: "Bali" },
]

export default function HomePage() {
  const router = useRouter()
  const [regional, setRegional] = useState("jkt")

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    router.push(`/portal/${regional}`)
  }

  return (
    <div
      className="relative overflow-hidden"
      style={{ minHeight: "100svh", backgroundColor: "#0C0E12" }}
    >
      {/* Background pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "url('/background_pattern.webp')",
          backgroundSize: "600px auto",
          backgroundRepeat: "repeat",
          backgroundPosition: "center top",
          opacity: 0.35,
        }}
      />
      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center px-6 pt-20 md:pt-28">
        {/* Logo */}
        <Image
          src="/logo.png"
          alt="RR Restorasi"
          width={220}
          height={56}
          className="brightness-0 invert"
          priority
        />

        {/* Tagline */}
        <p
          className="mt-4 text-center text-sm font-medium tracking-widest text-white/60 uppercase"
          style={{ fontFamily: "var(--font-montserrat)" }}
        >
          Lebih dari sekedar perbaikan
        </p>

        {/* Select form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 flex w-full max-w-[400px] flex-col items-center gap-3"
        >
          <p
            className="self-start text-xs font-semibold tracking-widest text-white/60 uppercase"
            style={{ fontFamily: "var(--font-montserrat)" }}
          >
            Pilih Cabang
          </p>

          {/* Native dropdown with custom chevron */}
          <div className="relative w-full">
            <select
              value={regional}
              onChange={(e) => setRegional(e.target.value)}
              className="w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-4 py-2.5 text-base font-medium text-[#171717] outline-none focus:ring-2 focus:ring-[#005BDD]/40"
              style={{ fontFamily: "var(--font-montserrat)" }}
            >
              {REGIONALS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            {/* Chevron 16×9 #181818 */}
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg width="16" height="9" viewBox="0 0 16 9" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.99824 4.87354L0 0L7.99824 9L16 0L7.99824 4.87354Z" fill="#181818"/>
              </svg>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg py-3 text-sm font-semibold text-white tracking-wide uppercase transition-[filter] hover:brightness-110"
            style={{
              background: "#005BDD",
              boxShadow:
                "0px 1px 2px rgba(10,13,18,0.05), inset 0px 0px 0px 1px rgba(10,13,18,0.18), inset 0px -2px 0px rgba(10,13,18,0.05)",
              fontFamily: "var(--font-montserrat)",
            }}
          >
            Lihat Status Kendaraan
          </button>

          <p
            className="text-center text-xs leading-5 text-white/40"
            style={{ fontFamily: "var(--font-montserrat)" }}
          >
            Pantau progres pengerjaan kendaraan Anda secara real-time.
            <br />
            Klik setiap item untuk melihat detail dan foto pengerjaan.
          </p>
        </form>
      </section>

      {/* Services carousel */}
      <div className="relative z-10 mt-16 overflow-hidden pb-8">
        {/* Side fades */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 md:w-40"
          style={{ background: "linear-gradient(to right, #0C0E12, transparent)" }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 md:w-40"
          style={{ background: "linear-gradient(to left, #0C0E12, transparent)" }}
        />

        {/* Scrolling track */}
        <div
          className="flex gap-16"
          style={{
            width: "max-content",
            animation: "carousel-scroll 40s linear infinite",
          }}
        >
          {CAROUSEL_ITEMS.map((service, i) => (
            <div
              key={i}
              className="relative shrink-0 overflow-hidden rounded-xl"
              style={{ width: 280, height: 234 }}
            >
              <Image
                src={service.image}
                alt={service.name}
                fill
                className="object-cover"
                sizes="280px"
              />
              {/* Blue gradient overlay */}
              <div
                className="absolute inset-x-0 bottom-0"
                style={{
                  height: 96,
                  background: "linear-gradient(0deg, #00078B 0%, rgba(0,7,139,0) 100%)",
                }}
              />
              <p
                className="absolute bottom-3 left-4 text-sm font-bold text-white md:text-base"
                style={{ fontFamily: "var(--font-montserrat)" }}
              >
                {service.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes carousel-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
