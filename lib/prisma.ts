import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Supabase pooler (session mode) caps clients at 15 for the whole project. Prisma's default
// pool is cpus*2+1, so one Railway container (or an old one still draining during a deploy)
// can take every slot and lock out logins. Cap it unless the URL already sets a limit.
function databaseUrl() {
  const url = process.env.DATABASE_URL
  if (!url || url.includes("connection_limit=")) return url
  return url + (url.includes("?") ? "&" : "?") + "connection_limit=5"
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: databaseUrl(),
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
