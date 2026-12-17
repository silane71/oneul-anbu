# 오늘안부

혼자 사는 어르신과 1인 가구가 **매일 버튼 한 번**으로 "오늘 괜찮아요"를 알리고,
돌봄 담당자·가족은 **응답 현황판**에서 연락이 필요한 사람을 바로 찾는 웹앱입니다.

- 접속 주소: https://oneul-anbu-phi.vercel.app
- 기획서: [PRD.md](PRD.md) · 구현 계획: [PLAN.md](PLAN.md)

## 왜 만들었나

돌봄 담당자는 많은 대상자에게 매일 전화를 걸어 안부를 확인합니다. 시간이 많이 들고,
연락이 닿지 않은 사람을 놓치기 쉽습니다. 오늘안부는 대상자가 스스로 안부를 알리게 하고,
**응답이 없는 사람만 눈에 띄게** 보여 주어 확인 시간을 줄이고 누락을 막습니다.

## 주요 기능

| 기능 | 누가 | 내용 |
|---|---|---|
| 안부 버튼 | 대상자 | 화면 가운데 큰 버튼 하나. 누르면 "확인되었습니다 (오전 9:12)". 같은 날 다시 열면 "오늘은 이미 확인되었습니다". 저장에 실패하면 "다시 눌러 주세요" |
| 응답 현황판 | 확인자 | 대상자별 상태를 색과 순서로 표시하고 1분마다 자동으로 새로 고침 |

현황판 상태 (마감 시각 기본 오후 6시, 한국 시간 기준)

- **미응답** (빨강, 맨 위): 마감이 지나도록 응답 없음 → 직접 연락
- **대기 중** (회색): 마감 전, 아직 응답 없음
- **늦은 응답** (노랑): 마감 후에 응답
- **응답** (초록): 마감 전에 응답

## 접속 방법 (비밀 주소)

로그인이 없는 대신, 대상자 화면과 현황판은 **각자에게만 알려 주는 추측할 수 없는 주소**로 엽니다.

- 대상자 화면: `/check/<대상자별 토큰>`
- 확인자 현황판: `/dashboard/<현황판 토큰>`

토큰은 서버 전용 비밀 값(`ACCESS_SECRET`)으로 만들어지므로 저장소에는 들어 있지 않습니다.
주소는 프로젝트 폴더에서 아래 명령으로 확인합니다. 나온 주소는 비밀번호처럼 다뤄 주세요.

```bash
npm run links -- https://oneul-anbu-phi.vercel.app
```

> 실습용 프로젝트라 대상자는 "대상자 A~E" 가상 샘플 5명만 사용합니다. 실제 개인정보는 넣지 않습니다.

## 기술 스택

- **Next.js 16** (App Router, TypeScript, Tailwind CSS): 화면과 서버 API를 한 프로젝트에서 처리
- **Supabase**: 응답 기록 저장 (`checkins` 표, 접근 규칙 RLS로 읽기·추가만 허용)
- **Vercel**: 배포
- 테스트: Node.js 내장 테스트 (`node --test`)

## 폴더 구조

```
app/
  page.tsx                  실습용 안내 화면
  check/[token]/            대상자 화면 (안부 버튼)
  dashboard/[token]/        확인자 응답 현황판
  api/checkin/route.ts      응답 저장·조회 API
  api/status/route.ts       현황판용 상태 API (현황판 토큰 필요)
lib/
  access.ts                 비밀 주소 토큰 계산·확인
  store.ts                  응답 기록 저장소 (Supabase)
  status.ts, time.ts        마감 판정, 한국 시간 계산
  residents.ts              가상 대상자 목록
supabase/migrations/        응답 기록 표와 접근 규칙(SQL)
scripts/links.ts            비밀 주소 출력 (npm run links)
tests/                      핵심 동작 테스트
```

## 내 컴퓨터에서 실행하기

1. 패키지 설치

   ```bash
   npm install
   ```

2. 프로젝트 폴더에 `.env` 파일을 만들고 아래 값을 채웁니다. (값은 GitHub에 올리지 않습니다)

   ```
   NEXT_PUBLIC_SUPABASE_URL=        # Supabase Project URL
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=  # Supabase publishable 키
   ACCESS_SECRET=                   # 32자 이상 무작위 문자열
   ```

3. Supabase에 표 만들기: `supabase/migrations` 폴더의 SQL을 적용합니다.

4. 실행과 확인

   ```bash
   npm run dev      # 개발 서버
   npm test         # 테스트
   npm run links    # 비밀 주소 확인
   ```

## 보안 메모

- `.env`와 `node_modules`는 `.gitignore`로 저장소에 올리지 않습니다.
- 배포 환경 변수에는 앱이 쓰는 3개(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ACCESS_SECRET`)만 등록합니다.
- 응답 시각은 데이터베이스가 한국 시간으로 직접 기록하므로 휴대폰 시계를 바꿔도 조작되지 않습니다.
- 실제 사용자를 쓰게 되면 로그인 등 추가 보호가 필요합니다. (PRD 7번 참고)
