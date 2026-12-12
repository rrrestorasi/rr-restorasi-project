import type { PaymentStatus } from "@/types"

/** The one set of payment labels used across the admin, invoice and dashboard. */
export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Belum Bayar",
  PARTIAL: "Bayar Sebagian",
  PAID: "Lunas",
}
