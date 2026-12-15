-- GĐ2: Cài đặt chung (một dòng duy nhất, id = 1). Chạy lại an toàn.
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
