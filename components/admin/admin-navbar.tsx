"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"

interface AdminNavbarProps {
  userName: string
  isSuperAdmin: boolean
}

export function AdminNavbar({ userName, isSuperAdmin }: AdminNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  const navLinks = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/units", label: "Unit Kendaraan" },
    { href: "/admin/receipts", label: "Tanda Terima" },
    ...(isSuperAdmin
      ? [
          { href: "/admin/users", label: "Kelola Admin" },
          { href: "/admin/export", label: "Export CSV" },
        ]
      : []),
  ]

  function isActive(href: string) {
    if (href === "/admin/dashboard") return pathname === "/admin/dashboard" || pathname === "/admin"
    return pathname.startsWith(href)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#E9EAEB] bg-white">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between px-8">

        {/* Left: Logo + desktop nav */}
        <div className="flex items-center gap-4">
          {/* Logo */}
          <Link href="/admin/dashboard" className="shrink-0">
            <Image src="/logo.png" alt="RR Restorasi" width={124} height={32} priority />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center rounded-[6px] px-3 py-2 text-base font-semibold transition-colors ${
                    active
                      ? "bg-[#F6F6F6] text-[#252B37]"
                      : "bg-white text-[#414651] hover:bg-[#F6F6F6] hover:text-[#252B37]"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Right: Avatar + name */}
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/admin/profile" className="flex items-center gap-3 rounded-lg hover:opacity-80">
            {/* Avatar */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A4A7AE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            {/* Name */}
            <span className="text-sm font-semibold text-[#414651]">{userName}</span>
          </Link>
        </div>

        {/* Mobile: hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-lg p-2 text-[#414651] hover:bg-[#F6F6F6] md:hidden"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="border-t border-[#E9EAEB] bg-white px-4 py-3 md:hidden">
          <div className="space-y-0.5">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-[6px] px-3 py-2.5 text-base font-semibold ${
                    active
                      ? "bg-[#F6F6F6] text-[#252B37]"
                      : "text-[#414651] hover:bg-[#F6F6F6]"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          {/* Profile link in mobile */}
          <div className="mt-3 border-t border-[#E9EAEB] pt-3">
            <Link
              href="/admin/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-[6px] px-3 py-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A4A7AE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-[#414651]">{userName}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
