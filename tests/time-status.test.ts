// 핵심 계산 검사: 한국 시간 날짜 경계와 마감 전후 상태 판정
import { test } from "node:test";
import assert from "node:assert/strict";
import { kstDateKey, formatHm, formatKoreanTime } from "../lib/time.ts";
import { getStatus, parseDeadline } from "../lib/status.ts";

// 한국 시간 = 세계 표준시(UTC) + 9시간
const kst = (iso: string) => new Date(`${iso}+09:00`);

test("한국 시간 자정을 기준으로 날짜가 바뀐다", () => {
  assert.equal(kstDateKey(kst("2026-12-17T23:59:00")), "2026-12-17");
  assert.equal(kstDateKey(kst("2026-12-18T00:00:00")), "2026-12-18");
  // 세계 표준시로는 아직 17일 15시지만 한국은 18일 0시
  assert.equal(kstDateKey(new Date("2026-12-17T15:00:00Z")), "2026-12-18");
});

test("시각 표기", () => {
  assert.equal(formatHm(kst("2026-12-17T18:40:00")), "18:40");
  assert.equal(formatKoreanTime(kst("2026-12-17T09:12:00")), "오전 9:12");
  assert.equal(formatKoreanTime(kst("2026-12-17T12:05:00")), "오후 12:05");
  assert.equal(formatKoreanTime(kst("2026-12-17T00:30:00")), "오전 12:30");
});

test("마감 시각 읽기: 형식이 틀리면 18:00", () => {
  assert.equal(parseDeadline("18:00"), 1080);
  assert.equal(parseDeadline("9:30"), 570);
  assert.equal(parseDeadline(undefined), 1080);
  assert.equal(parseDeadline("25:00"), 1080);
  assert.equal(parseDeadline("abc"), 1080);
});

test("상태 판정: 마감 전후", () => {
  const deadline = parseDeadline("18:00");
  // 응답 없음: 마감 1분 전은 대기 중, 마감 시각부터 미응답
  assert.equal(getStatus(null, kst("2026-12-17T17:59:00"), deadline), "waiting");
  assert.equal(getStatus(null, kst("2026-12-17T18:00:00"), deadline), "missed");
  // 응답 있음: 마감 전 응답은 응답, 마감 후 응답은 늦은 응답
  const now = kst("2026-12-17T19:00:00");
  assert.equal(getStatus(kst("2026-12-17T09:12:00"), now, deadline), "responded");
  assert.equal(getStatus(kst("2026-12-17T18:40:00"), now, deadline), "late");
});
