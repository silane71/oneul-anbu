// 확인자용 응답 현황판 (PRD Must 2)
import type { Metadata } from "next";
import StatusBoard from "./status-board";

export const metadata: Metadata = {
  title: "응답 현황판 | 오늘안부",
};

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-10">
      <h1 className="mb-6 text-3xl font-bold">오늘 응답 현황</h1>
      <StatusBoard />
    </main>
  );
}
