# 오늘안부 프로젝트 규칙서 (CLAUDE.md)

@AGENTS.md

## 프로젝트 개요

- **오늘안부**: 혼자 사는 노인과 1인 가구가 매일 버튼 한 번으로 안부를 알리고, 돌봄 담당자·가족이 응답 현황판에서 미응답자를 확인하는 웹앱이다.
- 기획 내용은 `PRD.md`가 기준이다. 기능을 만들거나 바꾸기 전에 `PRD.md`를 먼저 읽고, PRD에 없는 기능(특히 6번 "비범위")은 만들지 않는다.
- 만들 기능은 두 가지(Must)뿐이다.
  - Must 1: 대상자용 안부 버튼 화면 (대상자별 비밀 주소 `/check/<토큰>`)
  - 대상자·현황판 주소의 토큰은 `lib/access.ts`가 `.env`의 `ACCESS_SECRET`으로 만들고 서버에서 확인한다. 추측 가능한 id(a~e)로 접근하는 길을 다시 만들지 않는다. 주소 확인은 `npm run links`.
  - Must 2: 확인자용 응답 현황판 화면
- 각 기능의 "AI가 지킬 규칙"(버튼 크기, 마감 시간 18:00, 한국 시간 기준, 서버 시각 기록 등)은 `PRD.md` 5번을 그대로 따른다.

## 폴더 구조

- `app/`: 화면과 서버 쪽 코드(API). App Router 방식이며 `src` 폴더는 쓰지 않는다.
- `public/`: 이미지 같은 정적 파일
- `PRD.md`: 서비스 기획서
- `AGENTS.md`: Next.js가 자동으로 만들고 관리하는 안내 파일 (직접 고치지 않는다)
- import 별칭은 `@/*`를 쓴다.

## 언어

- 모든 설명과 주석은 한국어로 작성한다.

## 파일 위치

- 새 파일은 `my-app` 폴더 안에만 만든다.

## 기술 스택

- 기술 스택은 PRD에 정한 대로 Next.js로 고정한다. 다른 프레임워크로 바꾸거나 마이그레이션을 제안하지 않는다.
- 언어는 TypeScript, 스타일은 Tailwind CSS, 검사는 ESLint를 쓴다. (설치된 그대로 쓴다)
- 응답 기록 저장소는 PRD 8번에 정한 Supabase를 쓴다. (프로젝트 `oneul-anbu`, 서울 지역)
  - 표 구조와 접근 규칙(RLS)은 `supabase/migrations`에 SQL 파일로 남기고, Supabase CLI(`npx supabase db push --remote`)로 적용한다.
  - 앱은 `.env`의 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`로 접속한다. secret(service_role) 키는 쓰지 않는다.
- 배포는 Vercel을 사용한다.
- 설치된 Next.js는 학습 자료와 다를 수 있으므로, 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 안내를 확인한다.
- Next.js 버전 업그레이드는 먼저 사용자에게 묻고, 허락을 받은 뒤에만 한다.

## 작업 절차 (검증 루프)

코드를 바꿀 때마다 아래 순서를 반복(루프)한다.

1. 변경한다.
2. `npm run lint`와 `npm run build`를 실행해 오류가 없는지 확인한다.
3. 화면이 바뀐 작업이면 `npm run dev`로 띄워 실제로 보이는지 확인한다.
4. 문제가 있으면 고치고 다시 1번으로 돌아간다.
5. 통과하면 git 커밋으로 그 상태를 남긴다.
   - 커밋 메시지는 한국어로 무엇을 왜 바꿨는지 한 줄로 적는다.
   - 검증을 통과하지 못한 상태는 커밋하지 않는다.
6. 무엇을 왜 바꿨는지 한 줄로 요약해 알려준다.

변경 → 검사(lint·build) → 화면 확인 → (문제 있으면 수정 후 1번으로) → 커밋 → 한 줄 요약

## 코드 변경 보고

- 코드를 바꾸면 반드시 무엇을 왜 바꿨는지 한 줄로 알려준다.

## 비밀 정보와 인증

- `.env` 등 비밀 정보 파일과 `node_modules` 폴더는 `.gitignore`에 등록해 두고, 절대 커밋하지 않는다.
- 외부 서비스 인증이 필요하면 토큰 값을 사용자에게 묻거나 채팅에 출력하지 말고, `.env`에 있는 값을 읽어서 사용한다.
  - 예: Supabase를 쓸 상황이 생기면 Supabase CLI를 설치해 `.env`의 `SUPABASE_ACCESS_TOKEN`으로 작업한다.
  - 예: Vercel 작업(배포 등)이 필요하면 Vercel CLI를 설치해 `.env`의 `VERCEL_TOKEN`으로 인증해 작업한다.
- 비밀 값은 서버 쪽 코드에서만 읽고, 화면 코드나 `NEXT_PUBLIC_`으로 시작하는 변수에는 넣지 않는다. (`NEXT_PUBLIC_`은 Supabase URL·publishable 키처럼 공개되어도 되는 값에만 쓴다)
- Vercel에 배포할 때는 `.env` 전체를 올리지 않는다. 앱이 쓰는 3개만 Vercel 환경변수에 넣는다: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ACCESS_SECRET`. 작업용 토큰(`GITHUB_TOKEN`, `VERCEL_TOKEN`, `SUPABASE_ACCESS_TOKEN`, `OPENAI_API_KEY`, `SUPABASE_DB_PASSWORD`)은 넣지 않는다.
- `npm run links`로 나오는 비밀 주소는 채팅에 출력하지 않는다. 확인할 때는 토큰 부분을 가린다.

## 서브에이전트

- 서브에이전트는 작업이 크거나 검토처럼 다른 눈이 필요할 때만 쓴다.

## 커밋

- 커밋 메시지는 한국어로, 무엇을 왜 바꿨는지 한 줄로 적는다.
- 커밋하기 전에 `.env` 같은 비밀 값 파일이 커밋에 들어가지 않았는지 확인한다. (`git status`와 `git diff --cached --name-only`로 확인)
