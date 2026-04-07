-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('NOMINAL', 'PERCENTAGE');

-- AlterTable
ALTER TABLE "workshop_units" ADD COLUMN     "discountType" "DiscountType",
ADD COLUMN     "discountValue" INTEGER NOT NULL DEFAULT 0;
