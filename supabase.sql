-- Lối: bảng lưu dữ liệu. Chạy 1 lần trong Supabase → SQL Editor.
create table if not exists public.loi_docs (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  key        text        not null,           -- 'profile' hoặc 'yyyy-mm'
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Cho phép người đã đăng nhập dùng bảng qua Data API (cần khi tắt "Grant API access to new tables automatically").
grant select, insert, update, delete on public.loi_docs to authenticated;
revoke all on public.loi_docs from anon;

-- Mỗi người chỉ đọc và ghi được dữ liệu của chính mình.
alter table public.loi_docs enable row level security;

drop policy if exists "loi_select_own" on public.loi_docs;
drop policy if exists "loi_insert_own" on public.loi_docs;
drop policy if exists "loi_update_own" on public.loi_docs;
drop policy if exists "loi_delete_own" on public.loi_docs;

create policy "loi_select_own" on public.loi_docs for select to authenticated using (auth.uid() = user_id);
create policy "loi_insert_own" on public.loi_docs for insert to authenticated with check (auth.uid() = user_id);
create policy "loi_update_own" on public.loi_docs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "loi_delete_own" on public.loi_docs for delete to authenticated using (auth.uid() = user_id);
