// src/shared/lib/auth/SessionRefreshBoundary.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function SessionRefreshBoundary({ children, fallback }: Props) {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (error?.name === "SessionRefreshNeededError" && !isRefreshing) {
      setIsRefreshing(true);

      fetch("/api/auth/refresh-session", { method: "POST" })
        .then((res) => {
          if (res.ok) {
            router.refresh(); // 서버 컴포넌트 리렌더링
          } else {
            router.push("/login");
          }
        })
        .catch(() => router.push("/login"))
        .finally(() => setIsRefreshing(false));
    }
  }, [error, isRefreshing, router]);

  if (isRefreshing) {
    return fallback ?? <div>세션 갱신 중...</div>;
  }

  return children;
}
