"use client";

// 현황판 목록: 서버에서 오늘 상태를 받아 1분마다 새로 고친다 (PRD 5번 Must 2 규칙)
import { useEffect, useState } from "react";
import type { Status } from "@/lib/status";

type StatusData = {
  date: string; // "2026-12-17"
  deadline: string; // "18:00"
  updatedAt: string; // 마지막으로 불러온 시각 "14:51"
  items: { id: string; name: string; status: Status; time: string | null }[];
};

// 1분마다 자동으로 새로 고친다
const REFRESH_MS = 60_000;

// 상태별 글자와 색
const STATUS_STYLE: Record<Status, { label: string; row: string; badge: string }> = {
  missed: {
    label: "미응답",
    row: "border-red-300 bg-red-50",
    badge: "bg-red-600 text-white",
  },
  waiting: {
    label: "대기 중",
    row: "border-zinc-200 bg-zinc-50",
    badge: "bg-zinc-400 text-white",
  },
  late: {
    label: "늦은 응답",
    row: "border-amber-200 bg-white",
    badge: "bg-amber-100 text-amber-900",
  },
  responded: {
    label: "응답",
    row: "border-green-200 bg-white",
    badge: "bg-green-100 text-green-900",
  },
};

export default function StatusBoard({ token }: { token: string }) {
  const [data, setData] = useState<StatusData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/status", {
          cache: "no-store",
          headers: { "x-dashboard-token": token },
        });
        if (!res.ok) throw new Error("불러오기 실패");
        const next = (await res.json()) as StatusData;
        if (!cancelled) {
          setData(next);
          setFailed(false);
        }
      } catch {
        // 실패해도 이전 목록은 그대로 두고 안내만 띄운다
        if (!cancelled) setFailed(true);
      }
    }

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [token]);

  if (!data) {
    return (
      <p className="text-lg">
        {failed ? "현황을 불러오지 못했습니다. 잠시 후 다시 시도합니다." : "불러오는 중..."}
      </p>
    );
  }

  return (
    <>
      <dl className="mb-6 grid grid-cols-2 gap-x-4 gap-y-1 text-base text-zinc-700">
        <dt>날짜</dt>
        <dd className="font-semibold text-zinc-900">{data.date}</dd>
        <dt>마감 시각</dt>
        <dd className="font-semibold text-zinc-900">{data.deadline}</dd>
        <dt>마지막 새로 고침</dt>
        <dd>{data.updatedAt} (1분마다 자동)</dd>
      </dl>

      {failed && (
        <p role="alert" className="mb-4 rounded bg-amber-100 px-3 py-2 text-amber-900">
          최신 현황을 불러오지 못했습니다. 아래는 {data.updatedAt} 기준입니다.
        </p>
      )}

      <ul className="space-y-3">
        {data.items.map((item) => {
          const style = STATUS_STYLE[item.status];
          return (
            <li
              key={item.id}
              className={`flex items-center justify-between rounded-xl border px-4 py-4 ${style.row}`}
            >
              <span className="text-xl font-semibold">{item.name}</span>
              <span className={`rounded-full px-3 py-1 text-base font-semibold ${style.badge}`}>
                {style.label}
                {item.time && ` (${item.time})`}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
