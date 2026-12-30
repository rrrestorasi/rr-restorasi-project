"use client"

import { useState, useTransition } from "react"
import { changePasswordAction } from "@/app/actions/profile"

export function ChangePasswordForm() {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError("")
    setSuccess(false)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    startTransition(async () => {
      const result = await changePasswordAction(form)
      if (!result.success) {
        setError(result.error)
        return
      }
      setSuccess(true)
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
    })
  }

  const inputType = showPasswords ? "text" : "password"

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {[
        { name: "currentPassword", label: "Password Lama" },
        { name: "newPassword", label: "Password Baru" },
        { name: "confirmPassword", label: "Konfirmasi Password Baru" },
      ].map(({ name, label }) => (
        <div key={name} className={name === "currentPassword" ? "sm:col-span-2 xl:col-span-1" : ""}>
          <label className="mb-1.5 block text-sm font-medium text-[#414651]">{label}</label>
          <input
            type={inputType}
            name={name}
            value={form[name as keyof typeof form]}
            onChange={handleChange}
            required
            placeholder="••••••••"
            className={inputClass}
          />
        </div>
      ))}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-2 text-sm text-[#067647]">
          Password berhasil diganti.
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[#535862]">
          <input
            type="checkbox"
            checked={showPasswords}
            onChange={() => setShowPasswords((v) => !v)}
            className="rounded-md border-[#D5D7DA]"
          />
          Tampilkan password
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="shrink-0 rounded-full btn-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isPending ? "Menyimpan..." : "Ganti Password"}
        </button>
      </div>
    </form>
  )
}

const inputClass =
  "w-full appearance-none rounded-lg border border-[#D5D7DA] bg-white px-3.5 py-2.5 text-sm text-[#181D27] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
