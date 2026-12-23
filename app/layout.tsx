import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans, Montserrat } from "next/font/google"
import "./globals.css"
import { ErrorMotion } from "@/components/admin/motion"

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

// maximumScale 1: iOS tidak auto-zoom saat fokus input <16px (pinch-zoom tetap bisa di iOS)
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1 }

export const metadata: Metadata = {
  title: { default: "RR Restorasi", template: "%s | RR Restorasi" },
  description: "Cek status pengerjaan kendaraan Anda secara real-time di RR Restorasi.",
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? "http://localhost:3000"),
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* apply saved theme before paint (no flash) */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme"),e=document.documentElement;if(t==="dark")e.classList.add("dark");else if(t&&t!=="light")e.setAttribute("data-accent",t)}catch(e){}` }} />
      </head>
      <body className={`${jakartaSans.variable} ${montserrat.variable} font-[family-name:var(--font-jakarta)] antialiased`}>
        {children}
        <ErrorMotion />
      </body>
    </html>
  )
}
