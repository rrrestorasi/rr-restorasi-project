import { requireAuth } from "@/lib/session"
import { ChangePasswordForm } from "@/components/admin/change-password-form"
import { ThemePicker } from "@/components/admin/theme-picker"
import { SignOutButton } from "@/components/admin/sign-out-button"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

export default async function ProfilePage() {
  const session = await requireAuth()

  const roleLabel =
    session.user.role === "SUPER_ADMIN"
      ? "Super Admin"
      : `Admin Regional — ${REGIONAL_LABEL[session.user.regional ?? ""] ?? ""}`

  return (
    <div className="mx-auto max-w-md space-y-6 lg:max-w-none">
      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Profil Saya</h1>
        <p className="mt-1 text-base text-[#535862]">Akun, tampilan, dan keamanan</p>
      </div>

      {/* HP: satu kolom. Desktop: info + sesi di kiri, tema + ganti password di kanan. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr] lg:items-start">
        {/* Info */}
        <div className="rounded-lg border border-[#E9EAEB] glass p-5 lg:p-6">
          <h2 className="mb-4 text-base font-semibold text-[#181D27]">Informasi Akun</h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-[#717680]">Nama</p>
              <p className="mt-0.5 text-sm font-semibold text-[#181D27]">{session.user.name}</p>
            </div>
            <div className="border-t border-[#E9EAEB] pt-4">
              <p className="text-xs font-medium text-[#717680]">Email</p>
              <p className="mt-0.5 break-words text-sm font-semibold text-[#181D27]">{session.user.email}</p>
            </div>
            <div className="border-t border-[#E9EAEB] pt-4">
              <p className="text-xs font-medium text-[#717680]">Role</p>
              <p className="mt-0.5 text-sm font-semibold text-[#181D27]">{roleLabel}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 space-y-6">
          <ThemePicker />
          <ChangePasswordForm />
        </div>

        {/* Sign out */}
        <div className="rounded-lg border border-[#E9EAEB] glass p-5 lg:p-6">
          <h2 className="text-base font-semibold text-[#181D27]">Sesi</h2>
          <p className="mb-4 mt-1 text-sm text-[#535862]">Akhiri sesi di perangkat ini.</p>
          <SignOutButton />
        </div>
      </div>
    </div>
  )
}
