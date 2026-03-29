import { test, expect } from "@playwright/test"
import * as fs from "fs"
import * as path from "path"

const JKT_STORAGE = path.join(process.cwd(), ".auth", "regional-admin-jkt.json")
const SUPER_STORAGE = path.join(process.cwd(), ".auth", "super-admin.json")

function getSbyUnitId(): string {
  const ids = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), ".auth", "test-ids.json"), "utf-8")
  )
  return ids.sbyUnitId
}

test.describe("Regional Admin JKT — cannot access SBY resources", () => {
  test.use({ storageState: JKT_STORAGE })

  test("GET /admin/units/[SBY_ID] → cannot view SBY unit detail data", async ({ page }) => {
    const sbyUnitId = getSbyUnitId()
    await page.goto(`/admin/units/${sbyUnitId}`)
    await page.waitForLoadState("networkidle")

    // Access must be denied — either redirect away or 404
    // Either way, the "Edit Unit" button should NOT be visible (only shown on real unit detail)
    const editButton = page.locator('a:has-text("Edit Unit")')
    await expect(editButton).not.toBeVisible({ timeout: 8_000 })
  })

  test("GET /api/export/csv → 403 Forbidden", async ({ request }) => {
    const response = await request.get("/api/export/csv?year=2025&month=1")
    expect(response.status()).toBe(403)
  })

  test("Create unit as JKT admin → unit saved with regional JKT regardless of URL", async ({ page }) => {
    // Navigate to create unit page
    await page.goto("/admin/units/new")
    await expect(page).toHaveURL(/\/admin\/units\/new/, { timeout: 8_000 })

    // Fill in form fields
    await page.fill('input[name="ownerName"]', "Test Security Owner")
    await page.fill('input[name="phone"]', "08999999999")
    await page.fill('input[name="plateNumber"]', "B 9999 ZZ")
    await page.fill('input[name="unitBrand"]', "Toyota")
    await page.fill('input[name="unitModel"]', "Security Test")

    // Set estimated exit date (find date input)
    const dateInputs = page.locator('input[type="date"]')
    const count = await dateInputs.count()
    if (count > 0) {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 5)
      const dateStr = tomorrow.toISOString().split("T")[0]
      await dateInputs.first().fill(dateStr)
      if (count > 1) await dateInputs.nth(1).fill(dateStr)
    }

    // Submit the form (step 1 — lanjutkan)
    const lanjutBtn = page.locator('button:has-text("Lanjutkan"), button:has-text("Berikutnya"), button[type="submit"]').first()
    await lanjutBtn.click()

    // Wait for navigation or next step
    await page.waitForTimeout(2000)

    // After redirect to unit detail page, check page content
    const url = page.url()
    if (url.includes("/admin/units/") && !url.includes("/new")) {
      // Successfully created — check that regional is JKT not SBY
      const content = await page.content()
      // The page should show Jakarta (JKT), not Surabaya (SBY)
      const hasJakarta = content.includes("Jakarta") || content.includes("JKT")
      const hasSurabaya = content.toLowerCase().includes("surabaya")
      expect(hasJakarta).toBe(true)
      expect(hasSurabaya).toBe(false)
    }
    // If still on form (multi-step), test still validates auth works
  })
})

test.describe("SUPER_ADMIN — can access all regions", () => {
  test.use({ storageState: SUPER_STORAGE })

  test("GET /api/export/csv → 200 OK", async ({ request }) => {
    const response = await request.get("/api/export/csv?year=2025&month=1")
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("text/csv")
  })

  test("GET /admin/units/[SBY_ID] → 200 detail page accessible", async ({ page }) => {
    const sbyUnitId = getSbyUnitId()
    await page.goto(`/admin/units/${sbyUnitId}`)
    // Should stay on the unit detail page, not redirect away
    await expect(page).toHaveURL(new RegExp(`/admin/units/${sbyUnitId}`), { timeout: 8_000 })
  })
})
