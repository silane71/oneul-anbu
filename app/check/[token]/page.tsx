// 대상자 화면 (PRD Must 1): 대상자마다 추측할 수 없는 비밀 주소 /check/<토큰>
import { Suspense } from "react";
import { findResidentByToken, getAccessSecret } from "@/lib/access";
import CheckInButton from "./check-in-button";

export default function CheckPage(props: PageProps<"/check/[token]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <Suspense fallback={<p className="text-2xl">불러오는 중...</p>}>
        <CheckContent params={props.params} />
      </Suspense>
    </main>
  );
}

// 주소의 토큰으로 대상자를 찾아 인사말과 버튼을 보여 준다
async function CheckContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const resident = findResidentByToken(getAccessSecret(), token);

  if (!resident) {
    return <p className="text-2xl font-semibold">등록되지 않은 주소입니다</p>;
  }

  return (
    <>
      <h1 className="mb-12 text-3xl font-bold leading-snug">
        {resident.name}님,
        <br />
        오늘도 안녕하세요?
      </h1>
      <CheckInButton token={token} />
    </>
  );
}
