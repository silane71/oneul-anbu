// 대상자 응답 통로: 오늘 응답 여부 조회(GET)와 응답 저장(POST)
import { connection } from "next/server";
import { findResident } from "@/lib/residents";
import { getCheckIns, saveCheckIn } from "@/lib/store";
import { formatKoreanTime, kstDateKey } from "@/lib/time";

// GET /api/checkin?id=a → 이 대상자가 오늘 이미 응답했는지
export async function GET(request: Request) {
  await connection();
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!findResident(id)) {
    return Response.json({ error: "등록되지 않은 대상자입니다" }, { status: 404 });
  }

  // 응답 시각은 대상자 휴대폰이 아니라 서버 시각으로 판단한다
  const records = await getCheckIns(kstDateKey(new Date()));
  const checkedInAt = records[id];
  return Response.json({
    checkedIn: Boolean(checkedInAt),
    timeText: checkedInAt ? formatKoreanTime(checkedInAt) : null,
  });
}

// POST /api/checkin  { "id": "a" } → 오늘 응답 저장 (같은 날은 1건만)
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!findResident(id)) {
    return Response.json({ error: "등록되지 않은 대상자입니다" }, { status: 404 });
  }

  const result = await saveCheckIn(id, new Date());
  return Response.json({
    alreadyDone: result.alreadyDone,
    timeText: formatKoreanTime(result.checkedInAt),
  });
}
