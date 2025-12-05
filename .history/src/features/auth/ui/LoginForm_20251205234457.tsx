// src/features/auth/ui/LoginForm.tsx
"use client";

import { useActionState } from "react";
import { login } from "@features/auth/api/actions";
import { Button } from "@shared/ui/shadcn/components/ui/button";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <form action={formAction} className="flex flex-col gap-4 w-full max-w-sm">
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          이메일
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="px-3 py-2 border rounded-md"
          placeholder="you@example.com"
          defaultValue={"student@example.com"}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium">
          비밀번호
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="px-3 py-2 border rounded-md"
          placeholder="••••••••"
          defaultValue={"pass123"}
        />
      </div>

      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "로그인 중..." : "로그인"}
      </Button>
    </form>
  );
}
