export const dynamic = "force-dynamic"

import { v2 as cloudinary } from "cloudinary"
import { auth } from "@/auth"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
})

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"]
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"]

function isAllowedFile(file: File): boolean {
  if (ALLOWED_TYPES.includes(file.type)) return true
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."))
  return ALLOWED_EXTENSIONS.includes(ext)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return new Response("Unauthorized", { status: 401 })

  const formData = await req.formData()
  const file = formData.get("file") as File | null
  if (!file) return new Response("No file provided", { status: 400 })

  if (!isAllowedFile(file)) {
    return new Response("File type not allowed. Use JPEG, PNG, WebP, GIF, or HEIC.", { status: 415 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const base64 = buffer.toString("base64")
  const dataUrl = `data:${file.type};base64,${base64}`

  const result = await cloudinary.uploader.upload(dataUrl, {
    folder: "rr-restorasi",
    transformation: [
      { width: 1920, height: 1920, crop: "limit" },
      { quality: "auto:good", fetch_format: "auto" },
    ],
  })

  return Response.json({ url: result.secure_url })
}
