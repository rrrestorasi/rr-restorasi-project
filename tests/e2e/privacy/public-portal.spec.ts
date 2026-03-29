import { test, expect } from "@playwright/test"

// Seed data — private values that must NOT appear in public pages
const PRIVATE_OWNER_NAMES = ["Budi Santoso", "Dewi Kusuma", "Ahmad Fauzi", "Siti Rahayu", "Riko Pratama", "Ngurah Wirawan"]
const PHONE_PATTERN = /08\d{8,11}/

// No storageState — runs as unauthenticated public user

test.describe("Public portal — private data must not be exposed", () => {
  test("GET /portal/jkt → no owner names in page HTML", async ({ page }) => {
    await page.goto("/portal/jkt")
    await page.waitForLoadState("networkidle")
    const html = await page.content()

    for (const name of PRIVATE_OWNER_NAMES) {
      expect(html, `Owner name "${name}" should not appear in portal HTML`).not.toContain(name)
    }
  })

  test("GET /portal/jkt → no phone numbers in page HTML", async ({ page }) => {
    await page.goto("/portal/jkt")
    await page.waitForLoadState("networkidle")
    const html = await page.content()
    expect(html, "Phone numbers (08xxxx) should not appear in portal HTML").not.toMatch(PHONE_PATTERN)
  })

  test("GET /portal/jkt → plate numbers are masked (contain • character)", async ({ page }) => {
    await page.goto("/portal/jkt")
    await page.waitForLoadState("networkidle")

    const plates = page.locator('[data-testid="plate-number"]')
    const count = await plates.count()

    if (count === 0) {
      // No units shown today (carry-over might filter all out) — skip
      test.skip()
      return
    }

    const texts = await plates.allTextContents()
    for (const text of texts) {
      expect(text, `Plate "${text}" should contain • masking character`).toContain("•")
    }
  })

  test("GET /portal/jkt → full plate numbers not in HTML (no unmasked digits after prefix)", async ({ page }) => {
    await page.goto("/portal/jkt")
    await page.waitForLoadState("networkidle")
    const html = await page.content()
    // Raw seed plates like "B 1234 ABC", "B 5678 DEF" should not appear verbatim
    const rawPlates = ["B 1234 ABC", "B 5678 DEF", "B 9012 GHI", "B 7890 MNO"]
    for (const plate of rawPlates) {
      expect(html, `Raw plate "${plate}" should not appear in HTML`).not.toContain(plate)
    }
  })
})

test.describe("TV display — private data must not be exposed", () => {
  test("GET /tv/jkt → no owner names in rendered HTML", async ({ page }) => {
    await page.goto("/tv/jkt")
    await page.waitForLoadState("networkidle")
    const html = await page.content()

    for (const name of PRIVATE_OWNER_NAMES) {
      expect(html, `Owner name "${name}" should not appear in TV display HTML`).not.toContain(name)
    }
  })

  test("GET /tv/jkt → no phone numbers in rendered HTML", async ({ page }) => {
    await page.goto("/tv/jkt")
    await page.waitForLoadState("networkidle")
    const html = await page.content()
    expect(html, "Phone numbers should not appear in TV display HTML").not.toMatch(PHONE_PATTERN)
  })
})
