// src/shared/api/client.ts

type FetchOptions = RequestInit & {
  skipRefresh?: boolean;
};

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

/**
 * 토큰 갱신 요청 (중복 방지)
 */
async function refreshSession(): Promise<boolean> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = fetch("/api/auth/refresh-session", {
    method: "POST",
  })
    .then((res) => res.ok)
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });

  return refreshPromise;
}

/**
 * API Client with 401 interceptor
 */
export async function apiClient<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { skipRefresh = false, ...fetchOptions } = options;

  const url = endpoint.startsWith("http") ? endpoint : `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`;

  const response = await fetch(url, {
    ...fetchOptions,
    credentials: "include", // 쿠키 포함
  });

  // 401이고 갱신 시도 안 했으면 → 갱신 후 재시도
  if (response.status === 401 && !skipRefresh) {
    const refreshed = await refreshSession();

    if (refreshed) {
      // 갱신 성공 → 원래 요청 재시도
      return apiClient<T>(endpoint, { ...options, skipRefresh: true });
    }

    // 갱신 실패 → 로그인 페이지로
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Session expired");
  }

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}
