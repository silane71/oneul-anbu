// 실습용 가상 대상자 목록 (실제 개인정보는 넣지 않는다. PRD 7번)
export type Resident = {
  id: string; // 전용 주소에 쓰는 값 (예: /check/a)
  name: string; // 화면에 보이는 가명
};

export const residents: Resident[] = [
  { id: "a", name: "대상자 A" },
  { id: "b", name: "대상자 B" },
  { id: "c", name: "대상자 C" },
  { id: "d", name: "대상자 D" },
  { id: "e", name: "대상자 E" },
];

// id로 대상자를 찾는다. 없으면 undefined
export function findResident(id: string): Resident | undefined {
  return residents.find((r) => r.id === id);
}
