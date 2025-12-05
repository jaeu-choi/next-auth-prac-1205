// src/entities/session/api/actions.ts
"use server";

import { redirect } from "next/navigation";
import { setAuthTokens, clearAuthTokens } from "@shared/lib/auth/cookies";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type LoginState = { error: string } | null;

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    console.log(API_URL);
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
    }

    const data = await response.json();

    await setAuthTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
  } catch {
    return { error: "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요." };
  }

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await clearAuthTokens();
  redirect("/login");
}
