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

      <div className="divide-y divide-[#E9EAEB] rounded-lg border border-[#E9EAEB] glass">
        <Section title="Informasi Akun">
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
        <Section title="Ganti Password">
          <ChangePasswordForm />
        </Section>
      </div>
    </div>
  )
}

/** Satu baris pengaturan: judul di kiri, isi di kanan (di HP bertumpuk). */
function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 p-5 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8 lg:p-6">
      <div>
        <h2 className="text-sm font-semibold text-[#181D27]">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-[#717680]">{hint}</p>}
      </div>
      {children}
    </section>
  )
}
