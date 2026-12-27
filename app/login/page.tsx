"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (result?.error) {
      setError("Email atau password salah.")
      return
    }

    router.push("/admin")
    router.refresh()
  }

  return (
    // admin-shell: ikut warna tema (data-accent) & dark mode yang sama dengan dashboard
    <div className="admin-shell app-bg login-bg relative flex min-h-dvh items-center justify-center overflow-hidden px-4">
      {/* Ornamen latar: dua gumpalan warna aksen + kisi titik yang memudar */}
      <div aria-hidden className="login-blob left-[-8rem] top-[-8rem]" />
      <div aria-hidden className="login-blob login-blob-2 bottom-[-10rem] right-[-8rem]" />
      <div aria-hidden className="login-grid" />

      <div className="login-card dot-corner relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/70 glass-strong p-8 shadow-xl shadow-black/5">
        <div aria-hidden className="btn-gradient absolute inset-x-0 top-0 h-1" />
        <div aria-hidden className="login-ring" />
        <div className="mb-7 text-center">
          <Image src="/logo.png" alt="RR Restorasi" width={150} height={39} priority className="mx-auto" />
          <p className="mt-3 text-sm text-[#717680]">Masuk ke Dashboard Admin</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@rrrestorasi.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#414651]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A4A7AE] hover:text-[#414651]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-gradient w-full rounded-full py-2.5 text-sm font-semibold text-white shadow-md shadow-black/10 disabled:opacity-50"
          >
            {loading ? "Masuk..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  )
}

const inputClass =
  "w-full rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[var(--btn-2,#2563eb)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--btn-2,#2563eb)_15%,transparent)]"
