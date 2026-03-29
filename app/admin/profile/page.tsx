import { requireAuth } from "@/lib/session"
import { ChangePasswordForm } from "@/components/admin/change-password-form"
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
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#181D27]">Profil Saya</h1>
        <p className="mt-1 text-base text-[#535862]">Informasi akun dan keamanan</p>
      </div>

      {/* Info */}
      <div className="rounded-xl border border-[#E9EAEB] bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-[#181D27]">Informasi Akun</h2>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-[#717680]">Nama</p>
            <p className="mt-0.5 text-sm font-semibold text-[#181D27]">{session.user.name}</p>
          </div>
          <div className="border-t border-[#E9EAEB] pt-4">
            <p className="text-xs font-medium text-[#717680]">Email</p>
            <p className="mt-0.5 text-sm font-semibold text-[#181D27]">{session.user.email}</p>
          </div>
          <div className="border-t border-[#E9EAEB] pt-4">
            <p className="text-xs font-medium text-[#717680]">Role</p>
            <p className="mt-0.5 text-sm font-semibold text-[#181D27]">{roleLabel}</p>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-[#181D27]">Ganti Password</h2>
        <ChangePasswordForm />
      </div>

      {/* Sign out */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-[#181D27]">Sesi</h2>
        <SignOutButton />
      </div>
    </div>
  )
}
