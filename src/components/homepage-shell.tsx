"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { AuthProvider, type AuthMode } from "@/components/auth-context";

export function HomepageShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  const openAuth = (mode: AuthMode) => {
    router.push(mode === "login" ? "/login" : "/register");
  };

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider openAuth={openAuth}>
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          {children}
        </div>
      </AuthProvider>
    </MotionConfig>
  );
}
