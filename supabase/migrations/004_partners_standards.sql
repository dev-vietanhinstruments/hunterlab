-- GĐ4: Đối tác và Tiêu chuẩn. Chạy lại an toàn.
create table if not exists public.partners (
  id int primary key,
  name text not null,
  logo text not null,
  link text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.partners enable row level security;

create table if not exists public.standards (
  id int primary key,
  name text not null,
  description text not null default '',
  logo text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.standards enable row level security;
