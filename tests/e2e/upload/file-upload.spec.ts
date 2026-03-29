import { test, expect } from "@playwright/test"
import * as path from "path"

const SUPER_STORAGE = path.join(process.cwd(), ".auth", "super-admin.json")

// Minimal valid 1x1 pixel PNG (Cloudinary-compatible)
const MINIMAL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
)

test.describe("File upload — type validation (no auth needed for 401 test)", () => {
  test("POST /api/upload without auth → 401", async ({ request }) => {
    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "test.png",
          mimeType: "image/png",
          buffer: MINIMAL_PNG,
        },
      },
    })
    expect(response.status()).toBe(401)
  })
})

test.describe("File upload — authenticated validation", () => {
  test.use({ storageState: SUPER_STORAGE })

  test("Upload .txt file → 415 Unsupported Media Type", async ({ request }) => {
    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "document.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("hello world"),
        },
      },
    })
    expect(response.status()).toBe(415)
  })

  test("Upload .exe file → 415 Unsupported Media Type", async ({ request }) => {
    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "malware.exe",
          mimeType: "application/x-msdownload",
          buffer: Buffer.from("MZ fake exe"),
        },
      },
    })
    expect(response.status()).toBe(415)
  })

  test("Upload image > 5MB → 413 Request Entity Too Large", async ({ request }) => {
    // Create a 6MB buffer with PNG magic bytes prefix
    const sixMB = Buffer.alloc(6 * 1024 * 1024, 0x00)
    sixMB[0] = 0x89
    sixMB[1] = 0x50
    sixMB[2] = 0x4e
    sixMB[3] = 0x47 // PNG magic bytes

    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "large.png",
          mimeType: "image/png",
          buffer: sixMB,
        },
      },
    })
    expect(response.status()).toBe(413)
  })

  test("Upload valid PNG + auth → 200 with Cloudinary URL", async ({ request }) => {
    const response = await request.post("/api/upload", {
      multipart: {
        file: {
          name: "test.png",
          mimeType: "image/png",
          buffer: MINIMAL_PNG,
        },
      },
    })
    expect(response.status()).toBe(200)
    const body = await response.json()
    expect(body.url).toContain("cloudinary.com")
  })
})
