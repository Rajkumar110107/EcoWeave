"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  hasError?: boolean;
};

export function PasswordInput({
  className,
  hasError,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        className={cn(
          "w-full rounded-lg border bg-surface py-2.5 pr-11 pl-3.5 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
          hasError
            ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
            : "border-border focus:border-primary focus:ring-accent",
          className
        )}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-secondary transition-colors hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
