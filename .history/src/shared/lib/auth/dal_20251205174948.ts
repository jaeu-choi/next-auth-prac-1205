// src/shared/lib/auth/dal.ts
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decodeToken, isTokenExpired } from "./tokens";
import type { Session, SessionValidationResult } from "./types";

import { decodeToken, isTokenExpired } from "./tokens";
import type { SessionValidationResult } from "./types";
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
    return { status: "refresh_needed", user: null };
  }

  return { status: "unauthenticated", user: null };
});

/**
 * 인증 필수 페이지용 - 미인증 시 redirect
 */
export async function getAuthenticatedSession() {
  const result = await verifySession();

  if (result.status === "unauthenticated") {
    redirect("/login");
  }

  // refresh_needed인 경우 클라이언트에서 처리하도록
  // 또는 여기서 에러를 throw하고 error boundary에서 처리
  if (result.status === "refresh_needed") {
    // 옵션 1: 클라이언트 컴포넌트로 위임
    return { ...result, needsRefresh: true };

    // 옵션 2: redirect하여 클라이언트에서 갱신 후 복귀
    // redirect(`/api/auth/refresh-redirect?from=${encodeURIComponent(pathname)}`);
  }

  return result;
}
