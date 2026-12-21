-- Index untuk relasi & filter yang sering dipakai (aman dijalankan ulang)
CREATE INDEX IF NOT EXISTS "workshop_units_regional_entryDate_idx" ON "workshop_units"("regional", "entryDate");
CREATE INDEX IF NOT EXISTS "workshop_units_createdAt_idx" ON "workshop_units"("createdAt");
CREATE INDEX IF NOT EXISTS "unit_adjustments_unitId_idx" ON "unit_adjustments"("unitId");
CREATE INDEX IF NOT EXISTS "unit_tasks_unitId_idx" ON "unit_tasks"("unitId");
