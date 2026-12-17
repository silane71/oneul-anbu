// 응답 기록 저장소. 저장·조회는 이 파일의 두 함수로만 한다.
// 지금은 메모리에 임시 저장하고, PLAN 7번에서 이 파일 안쪽만 Upstash Redis로 바꾼다.
import { kstDateKey } from "./time.ts";

// 날짜("2026-12-17") → { 대상자 id → 응답 시각(ISO 문자열) }
type Records = Map<string, Map<string, string>>;

// 개발 서버가 코드를 다시 불러와도 기록이 남도록 전역 객체에 둔다
const globalStore = globalThis as typeof globalThis & { __checkIns?: Records };
const records: Records = (globalStore.__checkIns ??= new Map());

export type SaveResult = {
  checkedInAt: Date; // 오늘 처음 응답한 시각
  alreadyDone: boolean; // 이번 요청 전에 이미 응답했는지
};

// 응답을 저장한다. 같은 날 이미 응답했으면 처음 시각을 그대로 둔다 (하루 1건)
export async function saveCheckIn(residentId: string, now: Date): Promise<SaveResult> {
  const day = kstDateKey(now);
  let dayRecords = records.get(day);
  if (!dayRecords) {
    dayRecords = new Map();
    records.set(day, dayRecords);
  }
  const existing = dayRecords.get(residentId);
  if (existing) {
    return { checkedInAt: new Date(existing), alreadyDone: true };
  }
  dayRecords.set(residentId, now.toISOString());
  return { checkedInAt: now, alreadyDone: false };
}

// 주어진 날의 응답 기록을 { 대상자 id → 응답 시각 } 형태로 돌려준다
export async function getCheckIns(day: string): Promise<Record<string, Date>> {
  const dayRecords = records.get(day) ?? new Map<string, string>();
  return Object.fromEntries(
    [...dayRecords].map(([id, iso]) => [id, new Date(iso)]),
  );
}
