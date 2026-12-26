import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "@/auth.config";
import { logAuthEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, getUserAgent, verifyPassword } from "@/lib/security";
import { loginSchema } from "@/lib/validation/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember Me", type: "text" },
      },
      async authorize(rawCredentials, request) {
        const headers = request instanceof Request ? request.headers : new Headers();
        const ipAddress = getClientIp(headers);
        const userAgent = getUserAgent(headers);

        const parsed = loginSchema.safeParse({
          email: rawCredentials?.email,
          password: rawCredentials?.password,
          rememberMe:
            rawCredentials?.rememberMe === true ||
            rawCredentials?.rememberMe === "true",
        });

        if (!parsed.success) {
          await logAuthEvent({
            event: "LOGIN_FAILURE",
            ipAddress,
            userAgent,
            metadata: { reason: "invalid_payload" },
          });
          return null;
        }

        const { email, password, rememberMe } = parsed.data;

        const rateLimit = checkRateLimit(
          `login:${ipAddress}:${email}`,
          10,
          15 * 60 * 1000
        );
        if (!rateLimit.allowed) {
          await logAuthEvent({
            event: "LOGIN_FAILURE",
            email,
            ipAddress,
            userAgent,
            metadata: { reason: "rate_limited" },
          });
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            role: { select: { key: true } },
          },
        });

        if (!user || !user.passwordHash || !user.isActive || user.isSuspended) {
          await logAuthEvent({
            event: "LOGIN_FAILURE",
            userId: user?.id ?? null,
            email,
            ipAddress,
            userAgent,
            metadata: {
              reason: user?.isSuspended
                ? "account_suspended"
                : user
                  ? "inactive_or_no_password"
                  : "not_found",
            },
          });
          return null;
        }

        const passwordValid = await verifyPassword(password, user.passwordHash);
        if (!passwordValid) {
          await logAuthEvent({
            event: "LOGIN_FAILURE",
            userId: user.id,
            email,
            ipAddress,
            userAgent,
            metadata: { reason: "incorrect_password" },
          });
          return null;
        }

        await logAuthEvent({
          event: "LOGIN_SUCCESS",
          userId: user.id,
          email: user.email,
          ipAddress,
          userAgent,
          metadata: { role: user.role.key, rememberMe },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role.key,
          emailVerified: user.emailVerified,
          rememberMe,
        };
      },
    }),
  ],
  events: {
    async signOut(message) {
      const token = "token" in message ? message.token : null;
      await logAuthEvent({
        event: "LOGOUT",
        userId: typeof token?.id === "string" ? token.id : null,
        email: typeof token?.email === "string" ? token.email : null,
      });
    },
  },
});
