-- CreateEnum
CREATE TYPE "ReceiptType" AS ENUM ('UNIT', 'BARANG');

-- CreateTable
CREATE TABLE "receipts" (
    "id" TEXT NOT NULL,
    "number" SERIAL NOT NULL,
    "type" "ReceiptType" NOT NULL,
    "regional" "Regional" NOT NULL,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "plateNumber" TEXT,
    "vehicleType" TEXT NOT NULL,
    "itemDesc" TEXT,
    "notes" TEXT,
    "photoUrls" TEXT[],
    "receivedDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "receipts_pkey" PRIMARY KEY ("id")
);
