import "next-auth";
import "next-auth/jwt";
import type { RoleKey } from "@/lib/auth-shared";

declare module "next-auth" {
  interface User {
    id?: string;
    role?: RoleKey;
    emailVerified?: Date | null;
    rememberMe?: boolean;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email: string;
      image?: string | null;
      role: RoleKey;
      emailVerified: Date | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: RoleKey;
    emailVerified?: string | null;
    rememberMe?: boolean;
    sessionExpiresAt?: number;
  }
}
