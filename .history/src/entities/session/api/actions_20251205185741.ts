// src/entities/session/api/actions.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  
  if (!response.ok) {
    return { error: "Invalid credentials" };
  }
  
  const data = await response.json();
  const cookieStore = await cookies();
  
  cookieStore.set("accessToken", data.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60,
    path: "/",
  });
  
  cookieStore.set("refreshToken", data.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  
  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
  redirect("/login");
}
```

---

## 흐름 다이어그램
```
┌─────────────────────────────────────────────────────────────────┐
│                        Request Flow                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Request → middleware.ts                                      │
│     └─ 토큰 존재? → Yes: 통과 / No: /login redirect              │
│                                                                  │
│  2. Server Component → verifySession (DAL)                       │
│     ├─ authenticated → 정상 렌더링                                │
│     ├─ refresh_needed → 클라이언트에 신호                         │
│     └─ unauthenticated → redirect                                │
│                                                                  │
│  3. Client Component → apiClient 사용                            │
│     └─ 401 응답 시:                                               │
│        └─ POST /api/auth/refresh-session (Route Handler)         │
│           ├─ 성공 → 쿠키 갱신 → 원래 요청 재시도                   │
│           └─ 실패 → /login redirect                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘