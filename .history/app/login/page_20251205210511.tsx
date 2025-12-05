// app/login/page.tsx
import { LoginForm } from "@/features/auth";
import { verifySession } from "@/shared/lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  // 이미 로그인 상태면 홈으로
  const session = await verifySession();
  if (session.status === "authenticated") {
    redirect("/");
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-2xl font-bold">로그인</h1>
        <LoginForm />
      </div>
    </main>
  );
}
