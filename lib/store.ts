// 응답 기록 저장소. 저장·조회는 이 파일의 두 함수로만 한다.
// Supabase 접속 정보가 있으면 Supabase의 checkins 표에 저장하고,
// 없으면(자동 테스트 등) 메모리에 임시 저장한다.
import { kstDateKey } from "./time.ts";

export type SaveResult = {
  checkedInAt: Date; // 오늘 처음 응답한 시각
  alreadyDone: boolean; // 이번 요청 전에 이미 응답했는지
};

type Store = {
  saveCheckIn(residentId: string, now: Date): Promise<SaveResult>;
  getCheckIns(day: string): Promise<Record<string, Date>>;
};

// ── Supabase 저장소 ──────────────────────────────────────────
// 표 구조와 접근 규칙은 supabase/migrations 폴더 참고.
// 날짜와 응답 시각은 데이터베이스가 한국 시간 기준으로 직접 정한다.

type Row = { resident_id: string; checked_in_at: string };

function supabaseStore(url: string, key: string): Store {
  const endpoint = `${url}/rest/v1/checkins`;
  const headers = { apikey: key, "Content-Type": "application/json" };

  async function request(path: string, init?: RequestInit): Promise<Response> {
    return fetch(`${endpoint}${path}`, {
      ...init,
      headers: { ...headers, ...init?.headers },
      cache: "no-store",
    });
  }

  async function readRows(query: string): Promise<Row[]> {
    const res = await request(`?select=resident_id,checked_in_at&${query}`);
    if (!res.ok) throw new Error(`응답 기록 조회 실패 (${res.status})`);
    return (await res.json()) as Row[];
  }

  return {
    async saveCheckIn(residentId, now) {
      const res = await request("", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ resident_id: residentId }),
      });

      if (res.ok) {
        const [row] = (await res.json()) as Row[];
        return { checkedInAt: new Date(row.checked_in_at), alreadyDone: false };
      }

      // 409: 오늘 이미 응답함 → 처음 응답한 시각을 돌려준다 (하루 1건)
      if (res.status === 409) {
        const rows = await readRows(
          `day=eq.${kstDateKey(now)}&resident_id=eq.${encodeURIComponent(residentId)}`,
        );
        if (rows[0]) {
          return { checkedInAt: new Date(rows[0].checked_in_at), alreadyDone: true };
        }
      }
      throw new Error(`응답 저장 실패 (${res.status})`);
    },

    async getCheckIns(day) {
      const rows = await readRows(`day=eq.${day}`);
      return Object.fromEntries(rows.map((r) => [r.resident_id, new Date(r.checked_in_at)]));
    },
  };
}

// ── 메모리 저장소 (자동 테스트용) ─────────────────────────────

function memoryStore(): Store {
  // 날짜 → { 대상자 id → 응답 시각(ISO 문자열) }. 개발 서버가 코드를 다시 불러와도 남도록 전역에 둔다
  const g = globalThis as typeof globalThis & { __checkIns?: Map<string, Map<string, string>> };
  const records = (g.__checkIns ??= new Map());

  return {
    async saveCheckIn(residentId, now) {
      const day = kstDateKey(now);
      const dayRecords = records.get(day) ?? new Map<string, string>();
      records.set(day, dayRecords);
      const existing = dayRecords.get(residentId);
      if (existing) return { checkedInAt: new Date(existing), alreadyDone: true };
      dayRecords.set(residentId, now.toISOString());
      return { checkedInAt: now, alreadyDone: false };
    },

    async getCheckIns(day) {
      const dayRecords = records.get(day) ?? new Map<string, string>();
      return Object.fromEntries([...dayRecords].map(([id, iso]) => [id, new Date(iso)]));
    },
  };
}

// ── 어느 저장소를 쓸지 정한다 ─────────────────────────────────

function pickStore(): Store {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) return supabaseStore(url, key);

  // 배포된 서버에서 접속 정보가 빠졌으면 기록이 사라지지 않도록 바로 멈춘다
  if (process.env.NODE_ENV === "production") {
    throw new Error("Supabase 접속 정보(.env)가 없습니다");
  }
  return memoryStore();
}

let store: Store | undefined;
const getStore = () => (store ??= pickStore());

// 응답을 저장한다. 같은 날 이미 응답했으면 처음 시각을 그대로 둔다 (하루 1건)
export function saveCheckIn(residentId: string, now: Date): Promise<SaveResult> {
  return getStore().saveCheckIn(residentId, now);
}

// 주어진 날의 응답 기록을 { 대상자 id → 응답 시각 } 형태로 돌려준다
export function getCheckIns(day: string): Promise<Record<string, Date>> {
  return getStore().getCheckIns(day);
}
