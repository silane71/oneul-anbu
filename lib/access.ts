// 비밀 주소 만들기와 확인 (보안 점검 D1 대응)
// 대상자 화면과 현황판 주소에 추측할 수 없는 토큰을 넣고, 서버에서만 확인한다.
// 토큰은 .env의 ACCESS_SECRET(서버 전용 비밀 값)으로 계산하므로 저장소나 화면 코드에 남지 않는다.
import { createHmac, timingSafeEqual } from "node:crypto";
import { residents, type Resident } from "./residents.ts";

function makeToken(secret: string, purpose: string): string {
  // 같은 비밀 값이면 항상 같은 토큰이 나온다. 앞 24자(약 144비트)만 써도 추측할 수 없다
  return createHmac("sha256", secret).update(purpose).digest("base64url").slice(0, 24);
}

// 두 문자열이 같은지 걸린 시간으로 알아낼 수 없게 비교한다
function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function residentToken(secret: string, residentId: string): string {
  return makeToken(secret, `resident:${residentId}`);
}

export function dashboardToken(secret: string): string {
  return makeToken(secret, "dashboard");
}

// 주소의 토큰으로 대상자를 찾는다. 맞는 대상자가 없으면 undefined
export function findResidentByToken(secret: string, token: string): Resident | undefined {
  return residents.find((r) => sameText(residentToken(secret, r.id), token));
}

// 현황판 토큰이 맞는지 확인한다
export function isDashboardToken(secret: string, token: string): boolean {
  return sameText(dashboardToken(secret), token);
}

// 서버에서 비밀 값을 읽는다. 없으면 누구나 들어올 수 있게 되므로 바로 멈춘다
export function getAccessSecret(): string {
  const secret = process.env.ACCESS_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("ACCESS_SECRET(.env)이 없거나 너무 짧습니다");
  }
  return secret;
}
