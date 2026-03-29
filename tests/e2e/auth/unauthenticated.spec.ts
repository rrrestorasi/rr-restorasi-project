import { test, expect } from "@playwright/test"

// No storageState — runs as unauthenticated public user

test.describe("Unauthenticated access — admin routes must redirect to login", () => {
  const adminRoutes = [
    "/admin",
    "/admin/units",
    "/admin/dashboard",
    "/admin/users",
    "/admin/export",
  ]

  for (const route of adminRoutes) {
    test(`GET ${route} → redirects to /login`, async ({ page }) => {
      await page.goto(route)
      await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
    })
  }
})

test.describe("Unauthenticated access — API endpoints", () => {
  test("GET /api/export/csv → 401 Unauthorized", async ({ request }) => {
    const response = await request.get("/api/export/csv?year=2025&month=1")
    expect(response.status()).toBe(401)
  })

  test("POST /api/upload without auth → 401 Unauthorized", async ({ request }) => {
    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "test.jpg",
          mimeType: "image/jpeg",
          buffer: Buffer.from("fake-image-data"),
        },
      },
    })
    expect(response.status()).toBe(401)
  })
})

test.describe("Public routes — must be accessible without auth", () => {
  test("GET /portal/jkt → 200 OK", async ({ request }) => {
    const response = await request.get("/portal/jkt")
    expect(response.status()).toBe(200)
  })

  test("GET /tv/jkt → 200 OK", async ({ request }) => {
    const response = await request.get("/tv/jkt")
    expect(response.status()).toBe(200)
  })

  test("GET / (homepage) → 200 OK", async ({ request }) => {
    const response = await request.get("/")
    expect(response.status()).toBe(200)
  })
})
