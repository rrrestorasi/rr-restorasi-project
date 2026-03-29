import { PrismaClient } from "@prisma/client"
import * as fs from "fs"
import * as path from "path"

export default async function globalSetup() {
  const prisma = new PrismaClient()

  try {
    const sbyUnit = await prisma.workshopUnit.findFirst({
      where: { regional: "SBY" },
      select: { id: true },
    })

    if (!sbyUnit) {
      throw new Error(
        "Tidak ada unit SBY di database. Jalankan 'npm run db:seed' terlebih dahulu."
      )
    }

    const authDir = path.join(process.cwd(), ".auth")
    if (!fs.existsSync(authDir)) {
      fs.mkdirSync(authDir, { recursive: true })
    }

    fs.writeFileSync(
      path.join(authDir, "test-ids.json"),
      JSON.stringify({ sbyUnitId: sbyUnit.id })
    )

    console.log(`[global-setup] SBY unit ID: ${sbyUnit.id}`)
  } finally {
    await prisma.$disconnect()
  }
}
