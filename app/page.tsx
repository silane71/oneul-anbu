// 실습용 안내 화면: PRD에는 없는 길잡이 화면이다. (PLAN 1번)
// 대상자·현황판 주소는 비밀 주소라 이 화면에 링크로 올리지 않는다. (보안 점검 D1)
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12">
      <p className="mb-2 inline-block rounded bg-amber-100 px-2 py-1 text-sm text-amber-800">
        실습용 안내 화면
      </p>
      <h1 className="mb-6 text-3xl font-bold">오늘안부</h1>

      <p className="mb-4 text-lg leading-relaxed">
        대상자 화면과 확인자 현황판은 각자에게만 알려 주는 <b>비밀 주소</b>로 엽니다.
      </p>
      <p className="mb-2 text-lg">주소는 프로젝트 폴더의 터미널에서 확인합니다.</p>
      <pre className="rounded-lg bg-zinc-100 px-4 py-3 text-base">npm run links</pre>
    </main>
  );
}
