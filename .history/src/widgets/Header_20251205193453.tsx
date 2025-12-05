import Link from "next/link";
import { Button } from "@shared/ui/shadcn/components/ui/button";
export function Header() {
  return (
    <div className="flex w-full h-10">
      <div>로고</div>
      <nav>
        <Button asChild>
          <Link href="/rockets">로켓배송</Link>
        </Button>
        <Button asChild>
          <Link href="/fresh">로켓프레시</Link>
        </Button>
        <Button asChild>
          <Link href="/transectionhistory">지난구매</Link>
        </Button>
        <Button asChild>
          <Link href="/dashboard">대시보드</Link>
        </Button>
        <Button asChild>
          <Link href="/rockets">로켓배송</Link>
        </Button>
        <Button asChild>
          <Link href="/rockets">로켓배송</Link>
        </Button>
      </nav>
    </div>
  );
}
