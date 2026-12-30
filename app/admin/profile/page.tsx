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
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-[#181D27]">Profil Saya</h1>
        <SignOutButton />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Section title="Informasi Akun">
          <dl className="space-y-4">
            {[["Nama", session.user.name], ["Email", session.user.email], ["Role", roleLabel]].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-xs font-medium text-[#717680]">{k}</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold text-[#181D27]">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <Section title="Tema" hint="Berlaku di perangkat ini.">
          <ThemePicker />
        </Section>
        <Section title="Ganti Password" className="md:col-span-2 xl:col-span-1">
          <ChangePasswordForm />
        </Section>
      </div>
    </div>
  )
}

function Section({ title, hint, className = "", children }: { title: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`min-w-0 rounded-lg border border-[#E9EAEB] glass p-5 ${className}`}>
      <h2 className="text-base font-semibold text-[#181D27]">{title}</h2>
      {hint && <p className="mt-0.5 text-xs text-[#717680]">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}
