// src/shared/lib/auth/dal.ts
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { decodeToken, isTokenExpired } from "./tokens";
import { getAccessToken, getRefreshToken } from "./cookies";
import type { SessionValidationResult, User } from "./types";

export const verifySession = cache(async (): Promise<SessionValidationResult> => {
  const accessToken = await getAccessToken();
  const refreshToken = await getRefreshToken();

  if (!accessToken && !refreshToken) {
    return { status: "unauthenticated", user: null };
  }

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

  if (refreshToken) {
    return { status: "refresh_needed", user: null, needsRefresh: true };
  }

  return { status: "unauthenticated", user: null };
});

// ... 나머지 동일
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
