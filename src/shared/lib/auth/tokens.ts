// src/shared/lib/auth/tokens.ts
import type { JWTPayload } from "./types";

/**
 * JWT 디코딩 (서명 검증 없이 payload만 추출)
 * 실제 검증은 백엔드에서 수행
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    const [, payloadBase64] = token.split(".");
    if (!payloadBase64) return null;

    const payload = JSON.parse(Buffer.from(payloadBase64, "base64").toString("utf-8"));

    return payload as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * 토큰 만료 여부 확인
 * @param exp - expiration timestamp (seconds)
 * @param bufferSeconds - 만료 전 버퍼 (기본 30초)
 */
export function isTokenExpired(exp: number, bufferSeconds = 30): boolean {
  const nowSeconds = Math.floor(Date.now() / 1000);
  return exp <= nowSeconds + bufferSeconds;
}

/**
 * 토큰 남은 시간 (초)
 */
export function getTokenRemainingTime(exp: number): number {
  const nowSeconds = Math.floor(Date.now() / 1000);
  return Math.max(0, exp - nowSeconds);
}
