-- CreateEnum
CREATE TYPE "Regional" AS ENUM ('JKT', 'SBY', 'BALI');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'REGIONAL_ADMIN');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "regional" "Regional",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workshop_units" (
    "id" TEXT NOT NULL,
    "ownerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "unitBrand" TEXT NOT NULL,
    "unitModel" TEXT NOT NULL,
    "regional" "Regional" NOT NULL,
    "entryDate" TIMESTAMP(3) NOT NULL,
    "estimatedExit" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workshop_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unit_tasks" (
    "id" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "taskName" TEXT NOT NULL,
    "description" TEXT,
    "photoUrl" TEXT,
    "taskStatus" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "unit_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "unit_tasks" ADD CONSTRAINT "unit_tasks_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "workshop_units"("id") ON DELETE CASCADE ON UPDATE CASCADE;
