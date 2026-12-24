-- ============================================================
-- 빛의 축제 — Supabase 스키마 마이그레이션
-- 테이블: programs / guestbook / registrations
-- RLS: 공개 사이트(익명) 정책
-- ============================================================

create extension if not exists "pgcrypto";

-- ===== programs: 축제 프로그램 =====
create table if not exists public.programs (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null,
  event_time  timestamptz,
  time_label  text not null,
  day_label   text not null,
  location    text,
  duration    text,
  fee         text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  constraint programs_title_unique unique (title)
);

-- ===== guestbook: 방명록 =====
create table if not exists public.guestbook (
  id         uuid primary key default gen_random_uuid(),
  nickname   text not null check (length(nickname) between 1 and 30),
  message    text not null check (length(message) between 1 and 300),
  created_at timestamptz not null default now()
);

create index if not exists guestbook_created_at_idx
  on public.guestbook (created_at desc);

-- ===== registrations: 참가 신청 =====
create table if not exists public.registrations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(name) between 1 and 40),
  phone         text not null check (length(phone) between 1 and 20),
  email         text check (length(email) <= 80),
  program_id    uuid references public.programs(id) on delete set null,
  program_title text,
  party_size    int not null default 1 check (party_size between 1 and 20),
  notes         text check (length(notes) <= 300),
  status        text not null default 'pending'
                check (status in ('pending','confirmed','cancelled')),
  created_at    timestamptz not null default now()
);

create index if not exists registrations_created_at_idx
  on public.registrations (created_at desc);

-- ===== Row Level Security =====
alter table public.programs       enable row level security;
alter table public.guestbook      enable row level security;
alter table public.registrations  enable row level security;

-- programs: 누구나 읽기 / 쓰기는 service role만
drop policy if exists "programs_read" on public.programs;
create policy "programs_read" on public.programs
  for select using (true);

-- guestbook: 누구나 읽기·작성 / 수정·삭제는 service role만 (대시보드에서 중재)
drop policy if exists "guestbook_read"   on public.guestbook;
drop policy if exists "guestbook_insert" on public.guestbook;
create policy "guestbook_read"   on public.guestbook for select using (true);
create policy "guestbook_insert" on public.guestbook for insert with check (true);

-- registrations: 누구나 작성 / 읽기·수정·삭제는 service role만 (개인정보 보호)
drop policy if exists "registrations_insert" on public.registrations;
create policy "registrations_insert" on public.registrations
  for insert with check (true);

-- ===== seed: 프로그램 4종 =====
insert into public.programs
  (title, description, event_time, time_label, day_label, location, duration, fee, sort_order)
values
  ('체험 워크숍', '랜턴 만들기, 빛 그림 그리기, 사운드 시각화까지. 온 가족이 함께 즐기는 참여형 프로그램.',
   '2026-09-12 14:00:00+09', '14:00', '9월 12일', '시민광장 체험존', '60분', '5,000원 (키트 포함)', 1),
  ('야간 빛 퍼레이드', '도심을 가로지르는 거대한 빛의 행렬이 펼쳐집니다. LED 퍼포먼스와 드론 쇼가 함께하는 축제의 개막작.',
   '2026-09-12 19:00:00+09', '19:00', '9월 12일', '시민광장 메인길', '약 90분', '무료', 2),
  ('라이브 피날레', '아티스트들의 라이브 무대와 화려한 불꽃놀이로 축제의 대단원을 장식합니다.',
   '2026-09-12 21:00:00+09', '21:00', '9월 12일', '메인 스테이지', '120분', '무료', 3),
  ('푸드 마켓', '전국 푸드트럭과 로컬 맛집이 한자리에 모이는 미식 공간. 축제의 밤을 더욱 풍성하게 채워줍니다.',
   '2026-09-12 12:00:00+09', '12–22시', '9월 12일', '시민광장 북측', '12:00~22:00', '현금·카드 가능', 4)
on conflict (title) do nothing;

-- ===== program_clicks: 카드 클릭 이벤트 로그 (append-only) =====
create table if not exists public.program_clicks (
  id            uuid primary key default gen_random_uuid(),
  program_id    uuid references public.programs(id) on delete cascade,
  program_title text,
  created_at    timestamptz not null default now()
);

create index if not exists program_clicks_program_idx
  on public.program_clicks (program_id);
create index if not exists program_clicks_created_at_idx
  on public.program_clicks (created_at desc);

alter table public.program_clicks enable row level security;

-- 누구나 클릭 로그 작성 가능. 읽기/수정·삭제는 service role만 (RLS로 select 차단)
drop policy if exists "program_clicks_insert" on public.program_clicks;
create policy "program_clicks_insert" on public.program_clicks
  for insert with check (true);

-- ===== get_click_counts(): 프로그램별 클릭수 집계 (security definer, 읽기 전용) =====
create or replace function public.get_click_counts()
returns table (program_id uuid, title text, click_count bigint)
language sql
security definer
set search_path = public
as $$
  select p.id, p.title, count(c.id)::bigint as click_count
  from public.programs p
  left join public.program_clicks c on c.program_id = p.id
  group by p.id, p.title, p.sort_order
  order by p.sort_order;
$$;

-- ===== 권한 부여 (anon / authenticated) =====
-- RLS 정책과 별개로 테이블/함수에 대한 ROLE 권한을 명시 부여해야
-- 익명 클라이언트(anon)가 REST API로 select/insert/rpc 할 수 있습니다.
grant select on public.programs to anon, authenticated;
grant select, insert on public.guestbook to anon, authenticated;
grant insert on public.program_clicks to anon, authenticated;
grant insert on public.registrations to anon, authenticated;
grant execute on function public.get_click_counts() to anon, authenticated;

-- ===== 실시간(Realtime) 발행 =====
drop policy if exists "program_clicks_read" on public.program_clicks;
create policy "program_clicks_read" on public.program_clicks for select using (true);
grant select on public.program_clicks to anon, authenticated;

alter publication supabase_realtime add table public.guestbook, public.program_clicks;

-- 참가신청 수 카운트 RPC (개인정보 노출 없이 집계만)
create or replace function public.get_registration_count()
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(*)::bigint from public.registrations;
$$;
grant execute on function public.get_registration_count() to anon, authenticated;

-- ===== PostgREST 스키마 캐시 리로드 =====
-- 새 테이블/함수가 REST API에 즉시 반영되도록 스키마 캐시를 새로고침합니다.
notify pgrst, 'reload schema';
