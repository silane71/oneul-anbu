// 핵심 동작 검사: 같은 날 여러 번 눌러도 응답은 1건
import { test } from "node:test";
import assert from "node:assert/strict";
import { saveCheckIn, getCheckIns } from "../lib/store.ts";

const kst = (iso: string) => new Date(`${iso}+09:00`);

test("같은 날 두 번 저장해도 1건, 처음 시각이 남는다", async () => {
  const first = await saveCheckIn("a", kst("2030-01-01T09:12:00"));
  const second = await saveCheckIn("a", kst("2030-01-01T10:00:00"));

  assert.equal(first.alreadyDone, false);
  assert.equal(second.alreadyDone, true);
  assert.equal(second.checkedInAt.getTime(), kst("2030-01-01T09:12:00").getTime());

  const records = await getCheckIns("2030-01-01");
  assert.deepEqual(Object.keys(records), ["a"]);
});

test("다음 날이 되면 다시 응답할 수 있다", async () => {
  const next = await saveCheckIn("a", kst("2030-01-02T08:00:00"));
  assert.equal(next.alreadyDone, false);
  assert.deepEqual(Object.keys(await getCheckIns("2030-01-02")), ["a"]);
});
