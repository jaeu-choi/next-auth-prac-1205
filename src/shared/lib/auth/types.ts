// src/shared/lib/auth/types.ts

/**
 * JWT 토큰 페이로드
 */
export interface JWTPayload {
  sub: string; // user id
  email?: string;
  role?: string;
  exp: number; // expiration timestamp (seconds)
  iat: number; // issued at timestamp (seconds)
}

/**
 * 인증된 사용자 정보
 */
export interface User {
  id: string;
  email?: string;
  role?: string;
}

/**
 * 토큰 쌍
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * 세션 정보 (토큰 + 사용자)
 */
export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/**
 * 세션 검증 결과 (Discriminated Union)
 */
export type SessionValidationResult =
  | { status: "authenticated"; user: User; needsRefresh?: false }
  | { status: "refresh_needed"; user: null; needsRefresh: true }
  | { status: "unauthenticated"; user: null; needsRefresh?: false };

/**
 * 로그인 요청
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * 로그인 응답 (백엔드)
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

/**
 * 토큰 갱신 응답 (백엔드)
 */
export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string; // rotation 사용 시
}

/**
 * Server Action 결과
 */
export type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };
