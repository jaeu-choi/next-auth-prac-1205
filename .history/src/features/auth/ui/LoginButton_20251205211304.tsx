// src/features/auth/ui/LoginButton.tsx
import Link from "next/link";
import { Button } from "@/shared/ui/shadcn/components/ui/button";

interface Props {
  className?: string;
}

export function LoginButton({ className }: Props) {
  return (
    <Button asChild className={className}>
      <Link href="/login">로그인</Link>
    </Button>
  );
}
