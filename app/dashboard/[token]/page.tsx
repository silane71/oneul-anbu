// 확인자용 응답 현황판 (PRD Must 2): 비밀 주소 /dashboard/<토큰>으로만 열린다
import type { Metadata } from "next";
import { Suspense } from "react";
import { getAccessSecret, isDashboardToken } from "@/lib/access";
import StatusBoard from "./status-board";

export const metadata: Metadata = {
  title: "응답 현황판 | 오늘안부",
};

export default function DashboardPage(props: PageProps<"/dashboard/[token]">) {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-10">
      <Suspense fallback={<p className="text-lg">불러오는 중...</p>}>
        <DashboardContent params={props.params} />
      </Suspense>
    </main>
  );
}

// 주소의 토큰이 맞을 때만 현황판을 보여 준다
async function DashboardContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isDashboardToken(getAccessSecret(), token)) {
    return <p className="text-2xl font-semibold">주소가 올바르지 않습니다</p>;
  }

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">오늘 응답 현황</h1>
      <StatusBoard token={token} />
    </>
  );
}
