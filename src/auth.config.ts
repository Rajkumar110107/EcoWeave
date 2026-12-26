import type { NextAuthConfig } from "next-auth";
import { isRoleKey } from "@/lib/auth-shared";

const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;
const ONE_DAY_SECONDS = 60 * 60 * 24;

/**
 * Edge-safe Auth.js configuration shared between `src/proxy.ts` and `src/auth.ts`.
 * Contains no database or Node-only imports.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: THIRTY_DAYS_SECONDS,
    updateAge: 60 * 60 * 6,
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-authjs.session-token"
          : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = isRoleKey(user.role) ? user.role : undefined;
        token.emailVerified = user.emailVerified
          ? new Date(user.emailVerified).toISOString()
          : null;
        token.rememberMe = Boolean(user.rememberMe);
        const lifetime = user.rememberMe
          ? THIRTY_DAYS_SECONDS
          : ONE_DAY_SECONDS;
        token.sessionExpiresAt = Math.floor(Date.now() / 1000) + lifetime;
      }

      // Enforce shorter session window when "Remember me" was not checked
      if (
        typeof token.sessionExpiresAt === "number" &&
        Math.floor(Date.now() / 1000) > token.sessionExpiresAt
      ) {
        return {};
      }

      return token;
    },
    session({ session, token }) {
      if (
        session.user &&
        typeof token.id === "string" &&
        isRoleKey(token.role)
      ) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.emailVerified = token.emailVerified
          ? new Date(token.emailVerified)
          : null;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
