"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"

export function SignOutButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
      >
        Keluar dari Akun
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pop-overlay"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-white/70 glass-strong p-6 "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-zinc-800">Keluar dari Akun?</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Sesi Anda akan diakhiri dan Anda perlu login kembali.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Ya, Keluar
              </button>
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-lg border border-zinc-200 py-2 text-sm text-zinc-600 hover:bg-zinc-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
