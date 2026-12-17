// 핵심 보안 동작 검사: 비밀 주소가 맞을 때만 통과
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dashboardToken,
  findResidentByToken,
  isDashboardToken,
  residentToken,
} from "../lib/access.ts";

const secret = "test-secret-1234567890";

test("대상자 토큰으로 해당 대상자를 찾는다", () => {
  assert.equal(findResidentByToken(secret, residentToken(secret, "c"))?.id, "c");
});

test("추측한 주소(a, 빈 값, 다른 비밀 값으로 만든 토큰)는 통과하지 못한다", () => {
  assert.equal(findResidentByToken(secret, "a"), undefined);
  assert.equal(findResidentByToken(secret, ""), undefined);
  assert.equal(findResidentByToken(secret, residentToken("other-secret-123456", "a")), undefined);
});

test("현황판 토큰은 맞을 때만 통과하고, 대상자 토큰으로는 열리지 않는다", () => {
  assert.equal(isDashboardToken(secret, dashboardToken(secret)), true);
  assert.equal(isDashboardToken(secret, residentToken(secret, "a")), false);
  assert.equal(isDashboardToken(secret, ""), false);
});
