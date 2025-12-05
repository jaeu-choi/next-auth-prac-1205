// src/entities/session/api/actions.ts (간소화된 버전)
"use server";

import { redirect } from "next/navigation";
import { setAuthTokens, clearAuthTokens } from "@/shared/lib/auth/cookies";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    return { success: false, error: "Invalid credentials" };
  }

  const data = await response.json();

  await setAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });

  redirect("/dashboard");
}

export async function logout() {
  await clearAuthTokens();
  redirect("/login");
}
