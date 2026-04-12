-- CreateEnum
CREATE TYPE "AdjustmentType" AS ENUM ('ADD', 'DEDUCT');

-- CreateTable
CREATE TABLE "unit_adjustments" (
    "id" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "type" "AdjustmentType" NOT NULL,
    "value" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unit_adjustments_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "unit_adjustments" ADD CONSTRAINT "unit_adjustments_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "workshop_units"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- DropColumns (discount fields replaced by unit_adjustments)
ALTER TABLE "workshop_units" DROP COLUMN IF EXISTS "discountType";
ALTER TABLE "workshop_units" DROP COLUMN IF EXISTS "discountValue";

-- DropEnum (no longer needed)
DROP TYPE IF EXISTS "DiscountType";
