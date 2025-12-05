import Link from "next/link";
import { Button } from "@shared/ui/shadcn/components/ui/button";
export function Header() {
  return (
    <div className="flex w-full h-20 justify-between items-center py-10">
      <div>
        <Button asChild>
          <Link href="/">로고</Link>
        </Button>
      </div>
      <Button asChild>
        <Link href="/rockets">로켓배송</Link>
      </Button>
      <nav>
        <Button asChild>
          <Link href="/rockets">로켓배송</Link>
        </Button>
        <Button asChild>
          <Link href="/fresh">로켓프레시</Link>
        </Button>
        <Button asChild>
          <Link href="/buy-agian">지난구매</Link>
        </Button>
        <Button asChild>
          <Link href="/dashboard">대시보드</Link>
        </Button>
        <Button asChild>
          <Link href="/login">로그인</Link>
        </Button>
      </nav>
    </div>
  );
}
