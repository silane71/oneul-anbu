-- 대상자 응답 기록 표 (PRD 5번 Must 1·2)
-- 하루(한국 시간 기준 날짜)에 대상자 한 명당 1건만 저장된다.
create table public.checkins (
  day date not null,                  -- 한국 시간 기준 날짜 (예: 2026-12-17)
  resident_id text not null,          -- 대상자 id (예: a)
  checked_in_at timestamptz not null, -- 응답 시각
  primary key (day, resident_id)      -- 같은 날 같은 대상자는 1건만
);

-- 날짜와 응답 시각은 보내온 값과 상관없이 데이터베이스 서버 시각으로 정한다
-- (대상자 휴대폰 시계가 틀려도 영향을 받지 않게. PRD 5번 공통 규칙)
create function public.set_checkin_time()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.checked_in_at := now();
  new.day := (now() at time zone 'Asia/Seoul')::date;
  return new;
end;
$$;

create trigger checkins_set_time
  before insert on public.checkins
  for each row execute function public.set_checkin_time();

-- 접근 규칙(RLS)을 켠다. 아래에서 허락한 일만 할 수 있다.
alter table public.checkins enable row level security;

-- 앱(공개 키)은 읽기와 새 응답 추가만 할 수 있다. 고치기·지우기는 할 수 없다.
revoke all on public.checkins from anon, authenticated;
grant select, insert on public.checkins to anon, authenticated;

-- 읽기: 누구나 응답 기록을 볼 수 있다 (가상 샘플 데이터만 저장하므로)
create policy "응답 기록 읽기"
  on public.checkins for select
  to anon, authenticated
  using (true);

-- 추가: 등록된 대상자 a~e의 응답만 추가할 수 있다
create policy "응답 추가"
  on public.checkins for insert
  to anon, authenticated
  with check (resident_id in ('a', 'b', 'c', 'd', 'e'));
