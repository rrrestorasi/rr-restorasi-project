-- AlterTable
ALTER TABLE "workshop_units" ADD COLUMN "receiptId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "workshop_units_receiptId_key" ON "workshop_units"("receiptId");

-- AddForeignKey
ALTER TABLE "workshop_units" ADD CONSTRAINT "workshop_units_receiptId_fkey" FOREIGN KEY ("receiptId") REFERENCES "receipts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
