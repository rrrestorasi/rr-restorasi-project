import { test as setup, expect } from "@playwright/test"
import * as path from "path"
import * as fs from "fs"

const AUTH_DIR = path.join(process.cwd(), ".auth")

function ensureAuthDir() {
  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true })
}

async function loginAs(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/login")
  await page.fill('input[type="email"]', email)
  await page.fill('input[type="password"]', password)
  await page.click('button[type="submit"]')
  // Wait until redirected away from login
  await expect(page).not.toHaveURL(/\/login/, { timeout: 10_000 })
}

setup("authenticate as super admin", async ({ page }) => {
  ensureAuthDir()
  await loginAs(page, "superadmin@rrrestorasi.com", "password123")
  await page.context().storageState({ path: path.join(AUTH_DIR, "super-admin.json") })
})

setup("authenticate as regional admin JKT", async ({ page }) => {
  ensureAuthDir()
  await loginAs(page, "admin.jkt@rrrestorasi.com", "password123")
  await page.context().storageState({ path: path.join(AUTH_DIR, "regional-admin-jkt.json") })
})

setup("authenticate as regional admin SBY", async ({ page }) => {
  ensureAuthDir()
  await loginAs(page, "admin.sby@rrrestorasi.com", "password123")
  await page.context().storageState({ path: path.join(AUTH_DIR, "regional-admin-sby.json") })
})
