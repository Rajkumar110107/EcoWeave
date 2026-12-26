"use client";

import { createContext, useContext, type ReactNode } from "react";

export type AuthMode = "login" | "register";

type AuthContextValue = {
  openAuth: (mode: AuthMode) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  openAuth,
  children,
}: {
  openAuth: (mode: AuthMode) => void;
  children: ReactNode;
}) {
  return (
    <AuthContext.Provider value={{ openAuth }}>{children}</AuthContext.Provider>
  );
}

export function useAuthModal() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used inside AuthProvider");
  }
  return ctx;
}
