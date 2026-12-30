import { requireAuth } from "@/lib/session"
import { ChangePasswordForm } from "@/components/admin/change-password-form"
import { Section } from "@/components/admin/section"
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
    <div className="space-y-8 lg:space-y-10">
      <div className="flex items-center justify-between gap-3 border-b border-[#E9EAEB] pb-5">
        <h1 className="text-xl font-semibold text-[#181D27]">Profil Saya</h1>
        <SignOutButton />
      </div>

      <Section title="Informasi Akun" hint="Data akun yang sedang dipakai.">
        <dl className="grid gap-3 md:grid-cols-3">
          {[["Nama", session.user.name], ["Email", session.user.email], ["Role", roleLabel]].map(([k, v]) => (
            <div key={k} className="min-w-0 rounded-xl border border-[#E9EAEB] bg-white px-4 py-4 shadow-sm">
              <dt className="text-xs font-medium text-[#717680]">{k}</dt>
              <dd className="mt-1 break-words text-sm font-semibold text-[#181D27]">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <ThemePicker />

      <Section title="Ganti Password" hint="Masukkan password lama, lalu password baru dua kali.">
        <ChangePasswordForm />
      </Section>
    </div>
  )
}
