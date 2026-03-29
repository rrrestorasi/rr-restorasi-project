import { PrismaClient, Regional, TaskStatus, UserRole } from "@prisma/client"
import bcrypt from "bcryptjs"
import { addDays, subDays } from "date-fns"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Clean existing data
  await prisma.unitTask.deleteMany()
  await prisma.workshopUnit.deleteMany()
  await prisma.user.deleteMany()

  // --- Users ---
  const hashedPassword = await bcrypt.hash("password123", 12)

  const superAdmin = await prisma.user.create({
    data: {
      email: "superadmin@rrrestorasi.com",
      password: hashedPassword,
      name: "Super Admin",
      role: UserRole.SUPER_ADMIN,
      regional: null,
    },
  })

  const adminJKT = await prisma.user.create({
    data: {
      email: "admin.jkt@rrrestorasi.com",
      password: hashedPassword,
      name: "Admin Jakarta",
      role: UserRole.REGIONAL_ADMIN,
      regional: Regional.JKT,
    },
  })

  const adminSBY = await prisma.user.create({
    data: {
      email: "admin.sby@rrrestorasi.com",
      password: hashedPassword,
      name: "Admin Surabaya",
      role: UserRole.REGIONAL_ADMIN,
      regional: Regional.SBY,
    },
  })

  const adminBALI = await prisma.user.create({
    data: {
      email: "admin.bali@rrrestorasi.com",
      password: hashedPassword,
      name: "Admin Bali",
      role: UserRole.REGIONAL_ADMIN,
      regional: Regional.BALI,
    },
  })

  console.log("✅ Users seeded:", superAdmin.email, adminJKT.email, adminSBY.email, adminBALI.email)

  const today = new Date()

  // --- Workshop Units ---
  // Unit 1: JKT - Estimasi hari ini, sebagian completed
  const unit1 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Budi Santoso",
      phone: "08123456789",
      plateNumber: "B 1234 ABC",
      unitBrand: "Toyota",
      unitModel: "Avanza",
      regional: Regional.JKT,
      entryDate: subDays(today, 3),
      estimatedExit: today,
      tasks: {
        create: [
          {
            taskName: "Ganti Oli Mesin",
            description: "Oli mesin diganti dengan Castrol 10W-40 4L",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Servis AC",
            description: "Pembersihan filter AC dan pengisian freon",
            taskStatus: TaskStatus.PENDING,
          },
          {
            taskName: "Cek Rem",
            description: "Inspeksi kampas rem depan dan belakang",
            taskStatus: TaskStatus.PENDING,
          },
        ],
      },
    },
  })

  // Unit 2: JKT - Estimasi hari ini, semua completed
  const unit2 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Dewi Kusuma",
      phone: "08234567890",
      plateNumber: "B 5678 DEF",
      unitBrand: "Honda",
      unitModel: "CR-V",
      regional: Regional.JKT,
      entryDate: subDays(today, 2),
      estimatedExit: today,
      tasks: {
        create: [
          {
            taskName: "Ganti Busi",
            description: "Penggantian 4 busi NGK Iridium",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Tune Up",
            description: "Tune up mesin lengkap",
            taskStatus: TaskStatus.COMPLETED,
          },
        ],
      },
    },
  })

  // Unit 3: JKT - Carry-over (kemarin, masih pending)
  const unit3 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Ahmad Fauzi",
      phone: "08345678901",
      plateNumber: "B 9012 GHI",
      unitBrand: "Mitsubishi",
      unitModel: "Pajero Sport",
      regional: Regional.JKT,
      entryDate: subDays(today, 5),
      estimatedExit: subDays(today, 1),
      tasks: {
        create: [
          {
            taskName: "Repair Panel Kiri",
            description: "Perbaikan penyok pada panel pintu kiri",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Cat Ulang Panel",
            description: "Pengecatan ulang panel pintu kiri",
            taskStatus: TaskStatus.PENDING,
          },
          {
            taskName: "Poles Body",
            description: "Pemolesan body full",
            taskStatus: TaskStatus.PENDING,
          },
        ],
      },
    },
  })

  // Unit 4: SBY - Estimasi hari ini
  const unit4 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Siti Rahayu",
      phone: "08456789012",
      plateNumber: "L 3456 JKL",
      unitBrand: "Suzuki",
      unitModel: "Ertiga",
      regional: Regional.SBY,
      entryDate: subDays(today, 1),
      estimatedExit: today,
      tasks: {
        create: [
          {
            taskName: "Ganti Oli Transmisi",
            description: "Penggantian oli transmisi otomatis",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Flush Radiator",
            description: "Pembersihan dan pengisian ulang cairan radiator",
            taskStatus: TaskStatus.PENDING,
          },
        ],
      },
    },
  })

  // Unit 5: JKT - Estimasi besok (tidak muncul di portal hari ini)
  const unit5 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Riko Pratama",
      phone: "08567890123",
      plateNumber: "B 7890 MNO",
      unitBrand: "Daihatsu",
      unitModel: "Xenia",
      regional: Regional.JKT,
      entryDate: today,
      estimatedExit: addDays(today, 1),
      tasks: {
        create: [
          {
            taskName: "Spooring Balancing",
            description: "Penyetelan spooring dan balancing 4 roda",
            taskStatus: TaskStatus.PENDING,
          },
        ],
      },
    },
  })

  // Unit 6: BALI - Estimasi hari ini
  const unit6 = await prisma.workshopUnit.create({
    data: {
      ownerName: "Ngurah Wirawan",
      phone: "08678901234",
      plateNumber: "DK 1234 PQR",
      unitBrand: "Nissan",
      unitModel: "X-Trail",
      regional: Regional.BALI,
      entryDate: subDays(today, 4),
      estimatedExit: today,
      tasks: {
        create: [
          {
            taskName: "Ganti Timing Belt",
            description: "Penggantian timing belt beserta tensioner",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Ganti Water Pump",
            description: "Penggantian water pump",
            taskStatus: TaskStatus.COMPLETED,
          },
          {
            taskName: "Cek Sistem Pendingin",
            description: "Inspeksi menyeluruh sistem pendingin mesin",
            taskStatus: TaskStatus.PENDING,
          },
        ],
      },
    },
  })

  console.log("✅ Workshop units seeded:", unit1.id, unit2.id, unit3.id, unit4.id, unit5.id, unit6.id)
  console.log("")
  console.log("📋 Login credentials:")
  console.log("  Super Admin: superadmin@rrrestorasi.com / password123")
  console.log("  Admin JKT:   admin.jkt@rrrestorasi.com / password123")
  console.log("  Admin SBY:   admin.sby@rrrestorasi.com / password123")
  console.log("  Admin BALI:  admin.bali@rrrestorasi.com / password123")
  console.log("")
  console.log("🎉 Seeding completed!")
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
