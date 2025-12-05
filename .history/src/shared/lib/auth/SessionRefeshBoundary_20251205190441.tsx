// src/shared/lib/auth/SessionRefreshBoundary.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useCallback } from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRefreshNeeded?: boolean; // 서버에서 전달받은 갱신 필요 플래그
}

export function SessionRefreshBoundary({ children, fallback, onRefreshNeeded = false }: Props) {
  const router = useRouter();
  const isRefreshingRef = useRef(false);
  const hasAttemptedRef = useRef(false);

  const refreshSession = useCallback(async () => {
    // 이미 시도했거나 진행 중이면 스킵
    if (hasAttemptedRef.current || isRefreshingRef.current) {
      return;
    }

    isRefreshingRef.current = true;
    hasAttemptedRef.current = true;

    try {
      const res = await fetch("/api/auth/refresh-session", { method: "POST" });

      if (res.ok) {
        router.refresh();
      } else {
        router.push("/login");
      }
    } catch {
      router.push("/login");
    } finally {
      isRefreshingRef.current = false;
    }
  }, [router]);

  useEffect(() => {
    if (onRefreshNeeded) {
      refreshSession();
    }
  }, [onRefreshNeeded, refreshSession]);

  // 갱신 필요 상태면 fallback 표시
  if (onRefreshNeeded && !hasAttemptedRef.current) {
    return <>{fallback ?? <div>세션 갱신 중...</div>}</>;
  }

  return <>{children}</>;
}
