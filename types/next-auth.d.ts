import type { UserRole, Regional } from "@prisma/client"
import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface User {
    role: UserRole
    regional: Regional | null
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: UserRole
      regional: Regional | null
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: UserRole
    regional: Regional | null
  }
}
