// 대상자 응답 통로: 오늘 응답 여부 조회(GET)와 응답 저장(POST)
// 대상자는 비밀 주소의 토큰으로만 확인한다. 추측 가능한 id(a~e)로는 접근할 수 없다. (보안 점검 D1)
import { connection } from "next/server";
import { findResidentByToken, getAccessSecret } from "@/lib/access";
import { getCheckIns, saveCheckIn } from "@/lib/store";
import { formatKoreanTime, kstDateKey } from "@/lib/time";

const NOT_FOUND = () =>
  Response.json({ error: "등록되지 않은 주소입니다" }, { status: 404 });

// GET /api/checkin?token=… → 이 대상자가 오늘 이미 응답했는지
export async function GET(request: Request) {
  await connection();
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const resident = findResidentByToken(getAccessSecret(), token);
  if (!resident) return NOT_FOUND();

  // 응답 시각은 대상자 휴대폰이 아니라 서버(데이터베이스) 시각으로 판단한다
  const records = await getCheckIns(kstDateKey(new Date()));
  const checkedInAt = records[resident.id];
  return Response.json({
    checkedIn: Boolean(checkedInAt),
    timeText: checkedInAt ? formatKoreanTime(checkedInAt) : null,
  });
}

// POST /api/checkin  { "token": "…" } → 오늘 응답 저장 (같은 날은 1건만)
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { token?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  const resident = findResidentByToken(getAccessSecret(), token);
  if (!resident) return NOT_FOUND();

  const result = await saveCheckIn(resident.id, new Date());
  return Response.json({
    alreadyDone: result.alreadyDone,
    timeText: formatKoreanTime(result.checkedInAt),
  });
}
