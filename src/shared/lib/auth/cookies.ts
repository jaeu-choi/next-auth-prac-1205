// src/shared/lib/auth/cookies.ts
import "server-only";
import { cookies } from "next/headers";
import type { AuthTokens } from "./types";

/**
 * 쿠키 설정 옵션
 */
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

const ACCESS_TOKEN_MAX_AGE = 60 * 60; // 1시간
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7일

/**
 * Access Token 읽기
 */
export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("accessToken")?.value;
}

/**
 * Refresh Token 읽기
 */
export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("refreshToken")?.value;
}

/**
 * 모든 인증 토큰 읽기
 */
export async function getAuthTokens(): Promise<Partial<AuthTokens>> {
  const cookieStore = await cookies();

  return {
    accessToken: cookieStore.get("accessToken")?.value,
    refreshToken: cookieStore.get("refreshToken")?.value,
  };
}

/**
 * 토큰 존재 여부 확인 (유효성 검증 X)
 */
export async function hasAuthTokens(): Promise<{
  hasAccessToken: boolean;
  hasRefreshToken: boolean;
  hasAny: boolean;
}> {
  const cookieStore = await cookies();
  const hasAccessToken = cookieStore.has("accessToken");
  const hasRefreshToken = cookieStore.has("refreshToken");

  return {
    hasAccessToken,
    hasRefreshToken,
    hasAny: hasAccessToken || hasRefreshToken,
  };
}

/**
 * Access Token 설정 (Server Action / Route Handler에서만 사용)
 */
export async function setAccessToken(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", token, {
    ...COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
}

/**
 * Refresh Token 설정 (Server Action / Route Handler에서만 사용)
 */
export async function setRefreshToken(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("refreshToken", token, {
    ...COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

/**
 * 모든 인증 토큰 설정 (Server Action / Route Handler에서만 사용)
 */
export async function setAuthTokens(tokens: AuthTokens): Promise<void> {
  await setAccessToken(tokens.accessToken);
  await setRefreshToken(tokens.refreshToken);
}

/**
 * Access Token 삭제
 */
export async function deleteAccessToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
}

/**
 * Refresh Token 삭제
 */
export async function deleteRefreshToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("refreshToken");
}

/**
 * 모든 인증 토큰 삭제 (로그아웃)
 */
export async function clearAuthTokens(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
}
