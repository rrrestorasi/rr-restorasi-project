import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/session"
import { canAccessUnit } from "@/lib/permissions"
import { receiptNumber } from "@/lib/validators/receipt"
import { ReceiptDocument } from "@/components/admin/receipt-document"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const r = await prisma.receipt.findUnique({ where: { id } })
  return { title: r ? `Tanda Terima ${receiptNumber(r)}` : "Tanda Terima" }
}

export default async function ReceiptPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAuth()
  const { id } = await params

  const r = await prisma.receipt.findUnique({ where: { id } })
  if (!r) notFound()
  if (!canAccessUnit(session, r.regional)) redirect("/admin/receipts")

  return <ReceiptDocument r={r} />
}
