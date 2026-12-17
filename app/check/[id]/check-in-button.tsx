"use client";

// 안부 버튼과 결과 메시지 (PRD 5번 Must 1 규칙)
import { useEffect, useState } from "react";

type ViewState =
  | { kind: "loading" } // 오늘 이미 응답했는지 확인하는 중
  | { kind: "ready" } // 버튼을 누를 수 있음
  | { kind: "saving" } // 저장하는 중
  | { kind: "done"; timeText: string; already: boolean } // 저장 성공
  | { kind: "error" }; // 저장 실패

// 서버가 10초 안에 답하지 않으면 실패로 본다
const TIMEOUT_MS = 10_000;

export default function CheckInButton({ residentId }: { residentId: string }) {
  const [view, setView] = useState<ViewState>({ kind: "loading" });

  // 화면을 열면 오늘 이미 응답했는지 먼저 확인한다
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/checkin?id=${encodeURIComponent(residentId)}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { checkedIn: boolean; timeText: string | null }) => {
        if (cancelled) return;
        setView(
          data.checkedIn && data.timeText
            ? { kind: "done", timeText: data.timeText, already: true }
            : { kind: "ready" },
        );
      })
      // 확인에 실패해도 버튼은 누를 수 있게 둔다
      .catch(() => !cancelled && setView({ kind: "ready" }));
    return () => {
      cancelled = true;
    };
  }, [residentId]);

  async function handleClick() {
    setView({ kind: "saving" });
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: residentId }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) throw new Error("저장 실패");
      const data = (await res.json()) as { alreadyDone: boolean; timeText: string };
      // 서버가 저장 성공을 알려 준 뒤에만 "확인되었습니다"를 보여 준다
      setView({ kind: "done", timeText: data.timeText, already: data.alreadyDone });
    } catch {
      setView({ kind: "error" });
    }
  }

  if (view.kind === "loading") {
    return <p className="text-2xl">불러오는 중...</p>;
  }

  if (view.kind === "done") {
    return (
      <p role="status" className="text-3xl font-bold leading-snug text-green-700">
        {view.already ? "오늘은 이미 확인되었습니다" : "확인되었습니다"}
        <br />
        <span className="text-2xl font-semibold">({view.timeText})</span>
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={view.kind === "saving"}
        className="min-h-[120px] w-full rounded-2xl bg-green-600 px-6 text-3xl font-bold text-white shadow-md active:bg-green-700 disabled:opacity-60"
      >
        {view.kind === "saving" ? "보내는 중..." : "오늘 괜찮아요"}
      </button>
      {view.kind === "error" && (
        <p role="alert" className="text-2xl font-semibold text-red-700">
          다시 눌러 주세요
        </p>
      )}
    </div>
  );
}
