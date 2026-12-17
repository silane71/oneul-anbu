// 비밀 주소 출력: 대상자 5명과 현황판의 전용 주소를 터미널에 보여 준다.
// 사용법: npm run links                       (내 컴퓨터, http://localhost:3000)
//        npm run links -- https://배포주소       (배포한 주소 기준)
// 출력된 주소는 비밀번호처럼 다룬다. 채팅·게시판·GitHub에 올리지 않는다.
import { dashboardToken, getAccessSecret, residentToken } from "../lib/access.ts";
import { residents } from "../lib/residents.ts";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "");
const secret = getAccessSecret();

console.log("[확인자 현황판]");
console.log(`  ${base}/dashboard/${dashboardToken(secret)}`);
console.log("");
console.log("[대상자 화면]");
for (const r of residents) {
  console.log(`  ${r.name}: ${base}/check/${residentToken(secret, r.id)}`);
}
