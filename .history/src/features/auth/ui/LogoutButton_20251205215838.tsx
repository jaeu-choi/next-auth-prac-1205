// src/features/auth/ui/LogoutButton.tsx
"use client";

import { useTransition } from "react";
import { logout } from "@/src/entities/session/api/api/actions";
import { Button } from "@shared/ui/shadcn/components/ui/button";

interface Props {
  variant?: "default" | "ghost" | "outline";
  className?: string;
}

export function LogoutButton({ variant = "ghost", className }: Props) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(() => {
      logout();
    });
  };

  return (
    <Button variant={variant} onClick={handleLogout} disabled={isPending} className={className}>
      {isPending ? "로그아웃 중..." : "로그아웃"}
    </Button>
  );
}
