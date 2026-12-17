// 대상자 상태 판정 규칙 (PRD 5번 Must 2)
import { kstMinutesOfDay } from "./time.ts";

// responded: 응답, late: 늦은 응답, waiting: 대기 중(마감 전 미응답), missed: 미응답(마감 후)
export type Status = "responded" | "late" | "waiting" | "missed";

export const DEFAULT_DEADLINE = "18:00";

// "18:00" 같은 마감 시각을 자정부터의 분으로 바꾼다. 형식이 틀리면 기본값(18:00)을 쓴다
export function parseDeadline(value: string | undefined): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? "");
  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour <= 23 && minute <= 59) return hour * 60 + minute;
  }
  return 18 * 60;
}

// 분을 "18:00" 형식으로 바꾼다 (현황판에 마감 시각을 보여 줄 때 쓴다)
export function formatDeadline(minutes: number): string {
  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour}:${minute}`;
}

// 현황판 정렬 순서: 미응답 → 대기 중 → 늦은 응답 → 응답 (PLAN 6번)
export const STATUS_ORDER: Record<Status, number> = {
  missed: 0,
  waiting: 1,
  late: 2,
  responded: 3,
};

// 오늘 응답 시각(없으면 null)과 지금 시각, 마감 시각(분)으로 상태를 정한다
export function getStatus(
  checkedInAt: Date | null,
  now: Date,
  deadlineMinutes: number,
): Status {
  if (checkedInAt) {
    return kstMinutesOfDay(checkedInAt) >= deadlineMinutes ? "late" : "responded";
  }
  return kstMinutesOfDay(now) >= deadlineMinutes ? "missed" : "waiting";
}
