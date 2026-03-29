"use client"

import { useState, useTransition } from "react"
import { resetPasswordAction } from "@/app/actions/users"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

interface User {
  id: string
  name: string
  email: string
  role: string
  regional: string | null
  createdAt: Date
}

interface UserListProps {
  users: User[]
  currentUserId: string
}

export function UserList({ users, currentUserId }: UserListProps) {
  const [resetingId, setResetingId] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [isPending, startTransition] = useTransition()
  const [messages, setMessages] = useState<Record<string, { ok: boolean; text: string }>>({})

  function openReset(id: string) {
    setResetingId(id)
    setNewPassword("")
  }

  function handleReset(userId: string) {
    if (newPassword.length < 8) {
      setMessages((m) => ({ ...m, [userId]: { ok: false, text: "Minimal 8 karakter" } }))
      return
    }
    startTransition(async () => {
      const result = await resetPasswordAction(userId, { newPassword })
      setResetingId(null)
      setNewPassword("")
      setMessages((m) => ({
        ...m,
        [userId]: result.success
          ? { ok: true, text: "Password berhasil direset" }
          : { ok: false, text: result.error },
      }))
      setTimeout(
        () => setMessages((m) => { const n = { ...m }; delete n[userId]; return n }),
        3000
      )
    })
  }

  return (
    <div className="space-y-3">
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-[#E9EAEB] bg-white shadow-sm sm:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#E9EAEB] bg-white">
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Nama</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Email</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Role</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Cabang</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-[#717680]">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr
                key={user.id}
                className={`border-b border-[#E9EAEB] ${i % 2 === 0 ? "bg-[#FDFDFD]" : "bg-white"}`}
              >
                <td className="px-6 py-4 text-sm font-medium text-[#181D27]">
                  {user.name}
                  {user.id === currentUserId && (
                    <span className="ml-2 text-xs text-[#A4A7AE]">(Saya)</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-[#535862]">{user.email}</td>
                <td className="px-6 py-4 text-sm text-[#535862]">
                  {user.role === "SUPER_ADMIN" ? "Super Admin" : "Admin Regional"}
                </td>
                <td className="px-6 py-4 text-sm text-[#535862]">
                  {user.regional ? REGIONAL_LABEL[user.regional] ?? user.regional : "—"}
                </td>
                <td className="px-6 py-4">
                  <ResetCell
                    userId={user.id}
                    resetingId={resetingId}
                    newPassword={newPassword}
                    isPending={isPending}
                    message={messages[user.id]}
                    onOpen={openReset}
                    onPasswordChange={setNewPassword}
                    onSave={handleReset}
                    onCancel={() => setResetingId(null)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {users.map((user) => (
          <div key={user.id} className="rounded-xl border border-[#E9EAEB] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-[#181D27]">
                  {user.name}
                  {user.id === currentUserId && (
                    <span className="ml-2 text-xs font-normal text-[#A4A7AE]">(Saya)</span>
                  )}
                </p>
                <p className="mt-0.5 text-sm text-[#535862]">{user.email}</p>
              </div>
              <span className="shrink-0 rounded-full border border-[#D5D7DA] bg-white px-2.5 py-0.5 text-xs font-medium text-[#414651]">
                {user.role === "SUPER_ADMIN" ? "Super Admin" : "Admin Regional"}
              </span>
            </div>

            {user.regional && (
              <p className="mt-1 text-xs text-[#717680]">
                Cabang: {REGIONAL_LABEL[user.regional] ?? user.regional}
              </p>
            )}

            <div className="mt-3 border-t border-[#E9EAEB] pt-3">
              <ResetCell
                userId={user.id}
                resetingId={resetingId}
                newPassword={newPassword}
                isPending={isPending}
                message={messages[user.id]}
                onOpen={openReset}
                onPasswordChange={setNewPassword}
                onSave={handleReset}
                onCancel={() => setResetingId(null)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ResetCell({
  userId,
  resetingId,
  newPassword,
  isPending,
  message,
  onOpen,
  onPasswordChange,
  onSave,
  onCancel,
}: {
  userId: string
  resetingId: string | null
  newPassword: string
  isPending: boolean
  message?: { ok: boolean; text: string }
  onOpen: (id: string) => void
  onPasswordChange: (v: string) => void
  onSave: (id: string) => void
  onCancel: () => void
}) {
  if (resetingId === userId) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={newPassword}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder="Password baru (min. 8)"
          className="w-48 rounded-lg border border-[#D5D7DA] bg-white px-3 py-1.5 text-sm text-[#181D27] shadow-[0px_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#414651] focus:ring-2 focus:ring-[#181D27]/10"
          autoFocus
        />
        <button
          onClick={() => onSave(userId)}
          disabled={isPending}
          className="rounded-lg border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1.5 text-sm font-semibold text-[#067647] hover:bg-[#d1fae5] disabled:opacity-50"
        >
          Simpan
        </button>
        <button
          onClick={onCancel}
          className="rounded-lg border border-[#D5D7DA] bg-white px-3 py-1.5 text-sm text-[#414651] hover:bg-zinc-50"
        >
          Batal
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onOpen(userId)}
        className="rounded-lg border border-[#D5D7DA] bg-white px-3 py-1.5 text-sm font-medium text-[#414651] shadow-xs hover:bg-zinc-50"
      >
        Reset Password
      </button>
      {message && (
        <span className={`text-xs font-medium ${message.ok ? "text-[#067647]" : "text-red-500"}`}>
          {message.text}
        </span>
      )}
    </div>
  )
}
