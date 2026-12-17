// 한국 시간(KST) 계산 모음. 모든 날짜·시간은 이 파일의 함수로만 계산한다. (PRD 5번 공통 규칙)

const TIME_ZONE = "Asia/Seoul";

// 주어진 시각을 한국 시간 기준 연·월·일·시·분으로 나눈다
function kstParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
  };
}

// 한국 시간 기준 날짜 이름 (예: "2026-12-17"). 하루는 자정(00:00)에 바뀐다
export function kstDateKey(date: Date): string {
  const p = kstParts(date);
  return `${p.year}-${p.month}-${p.day}`;
}

// 한국 시간 기준 자정부터 몇 분 지났는지 (예: 18:00 → 1080)
export function kstMinutesOfDay(date: Date): number {
  const p = kstParts(date);
  return p.hour * 60 + p.minute;
}

// 24시간 표기 (예: "18:40"). 현황판에 쓴다
export function formatHm(date: Date): string {
  const p = kstParts(date);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

// 오전/오후 표기 (예: "오전 9:12"). 대상자 화면에 쓴다
export function formatKoreanTime(date: Date): string {
  const p = kstParts(date);
  const ampm = p.hour < 12 ? "오전" : "오후";
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  return `${ampm} ${hour12}:${String(p.minute).padStart(2, "0")}`;
}
