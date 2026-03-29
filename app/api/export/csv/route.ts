export const dynamic = "force-dynamic"

import { auth } from "@/auth"
import { getMonthlyUnits } from "@/lib/db/analytics"
import { computeOverallStatus } from "@/lib/utils/status"
import { escapeCSV } from "@/lib/utils/csv"
import { format } from "date-fns"
import type { Regional } from "@prisma/client"

const REGIONAL_LABEL: Record<string, string> = {
  JKT: "Jakarta",
  SBY: "Surabaya",
  BALI: "Bali",
}

export async function GET(request: Request) {
  const session = await auth()

  if (!session) {
    return new Response("Unauthorized", { status: 401 })
  }
  if (session.user.role !== "SUPER_ADMIN") {
    return new Response("Forbidden", { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()))
  const monthParam = searchParams.get("month")
  const month = monthParam ? parseInt(monthParam) : undefined
  const regionalParam = searchParams.get("regional")
  const regional = regionalParam ? (regionalParam as Regional) : undefined

  if (isNaN(year) || (month !== undefined && (isNaN(month) || month < 1 || month > 12))) {
    return new Response("Invalid year or month", { status: 400 })
  }

  const units = await getMonthlyUnits(year, month, regional)

  const headers = [
    "ID",
    "Nama Pemilik",
    "No. HP",
    "Nomor Polisi",
    "Merk",
    "Model",
    "Cabang",
    "Tanggal Masuk",
    "Est. Tanggal Keluar",
    "Status",
    "Total Task",
    "Task Pending",
    "Task Selesai",
    "Daftar Pengerjaan Pending",
    "Daftar Pengerjaan Selesai",
  ]

  const rows = units.map((unit) => {
    const overallStatus = computeOverallStatus(unit.tasks)
    const completedTasks = unit.tasks.filter((t) => t.taskStatus === "COMPLETED")
    const pendingTasks = unit.tasks.filter((t) => t.taskStatus !== "COMPLETED")

    return [
      unit.id,
      unit.ownerName,
      unit.phone,
      unit.plateNumber,
      unit.unitBrand,
      unit.unitModel,
      REGIONAL_LABEL[unit.regional] ?? unit.regional,
      format(new Date(unit.entryDate), "dd/MM/yyyy"),
      format(new Date(unit.estimatedExit), "dd/MM/yyyy"),
      overallStatus === "COMPLETED" ? "Selesai" : "Dalam Proses",
      unit._count.tasks,
      pendingTasks.length,
      completedTasks.length,
      pendingTasks.map((t) => t.taskName).join("; "),
      completedTasks.map((t) => t.taskName).join("; "),
    ].map(escapeCSV)
  })

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n")

  const filename = month
    ? `workshop-${year}-${String(month).padStart(2, "0")}${regional ? `-${regional}` : ""}.csv`
    : `workshop-${year}-semua-bulan${regional ? `-${regional}` : ""}.csv`

  return new Response("\uFEFF" + csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  })
}
