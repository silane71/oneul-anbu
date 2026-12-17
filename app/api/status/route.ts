// 현황판 통로: 오늘 대상자별 상태를 정렬해서 돌려준다
import { connection } from "next/server";
import { residents } from "@/lib/residents";
import { getCheckIns } from "@/lib/store";
import { formatDeadline, getStatus, parseDeadline, STATUS_ORDER } from "@/lib/status";
import { formatHm, kstDateKey } from "@/lib/time";

export async function GET() {
  await connection();
  const now = new Date();
  const today = kstDateKey(now);
  // 마감 시각은 서버에서만 읽는다 (테스트용 설정, 기본 18:00)
  const deadline = parseDeadline(process.env.DEADLINE);
  const records = await getCheckIns(today);

  const items = residents
    .map((r, index) => {
      const checkedInAt = records[r.id] ?? null;
      return {
        id: r.id,
        name: r.name,
        status: getStatus(checkedInAt, now, deadline),
        time: checkedInAt ? formatHm(checkedInAt) : null,
        index,
      };
    })
    // 상태 순서대로, 같은 상태끼리는 원래 목록 순서대로
    .sort((x, y) => STATUS_ORDER[x.status] - STATUS_ORDER[y.status] || x.index - y.index)
    .map((item) => ({
      id: item.id,
      name: item.name,
      status: item.status,
      time: item.time,
    }));

  return Response.json({
    date: today,
    deadline: formatDeadline(deadline),
    updatedAt: formatHm(now),
    items,
  });
}
