// src/shared/lib/auth/dal.ts
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
// import { decodeToken, isTokenExpired } from "./tokens.ts";

import { decodeToken, isTokenExpired } from "./tokens";
import type { SessionValidationResult, User } from "./types";

/**
 * 세션 검증 (cache로 요청당 1번만 실행)
 * 토큰 갱신은 하지 않음 - 만료 시 상태만 반환
 */
export const verifySession = cache(async (): Promise<SessionValidationResult> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  // 토큰 없음
  if (!accessToken && !refreshToken) {
    return { status: "unauthenticated", user: null };
  }

  // Access Token 검증
  if (accessToken) {
    const payload = decodeToken(accessToken);

    if (payload && !isTokenExpired(payload.exp)) {
      return {
        status: "authenticated",
        user: {
          id: payload.sub,
          email: payload.email,
          role: payload.role,
        },
      };
    }
  }

  // Access Token 없거나 만료 → Refresh 필요 상태 반환
  if (refreshToken) {
    return { status: "refresh_needed", user: null, needsRefresh: true };
  }

  return { status: "unauthenticated", user: null };
});

/**
 * 인증 필수 페이지용 - 미인증 시 redirect
 * @returns authenticated 상태만 반환 (나머지는 redirect 또는 throw)
 */
export async function getAuthenticatedSession(): Promise<{ user: User; needsRefresh?: false }> {
  const result = await verifySession();

  if (result.status === "unauthenticated") {
    redirect("/login");
  }

  if (result.status === "refresh_needed") {
    // 옵션 1: 에러 throw → error boundary나 클라이언트에서 처리
    throw new SessionRefreshNeededError();

    // 옵션 2: redirect로 클라이언트 갱신 페이지 이동
    // redirect("/auth/refresh");
  }

  return { user: result.user };
}

/**
 * 세션 갱신 필요 에러
 */
export class SessionRefreshNeededError extends Error {
  constructor() {
    super("Session refresh needed");
    this.name = "SessionRefreshNeededError";
  }
}
