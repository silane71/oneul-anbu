import Link from "next/link";
import { residents } from "@/lib/residents";

// 실습용 안내 화면: PRD에는 없는 길잡이 화면이다. (PLAN 1번)
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12">
      <p className="mb-2 inline-block rounded bg-amber-100 px-2 py-1 text-sm text-amber-800">
        실습용 안내 화면
      </p>
      <h1 className="mb-8 text-3xl font-bold">오늘안부</h1>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">확인자</h2>
        <Link
          href="/dashboard"
          className="block rounded-lg border border-zinc-300 px-4 py-3 text-lg hover:bg-zinc-50"
        >
          응답 현황판 열기
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">대상자 화면</h2>
        <ul className="space-y-2">
          {residents.map((r) => (
            <li key={r.id}>
              <Link
                href={`/check/${r.id}`}
                className="block rounded-lg border border-zinc-300 px-4 py-3 text-lg hover:bg-zinc-50"
              >
                {r.name} 화면
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
