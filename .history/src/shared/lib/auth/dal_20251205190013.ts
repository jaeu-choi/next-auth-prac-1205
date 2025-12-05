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
