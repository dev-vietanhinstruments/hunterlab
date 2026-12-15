-- GĐ3: Banner (slider). Chạy lại an toàn.
create table if not exists public.banners (
  id int primary key,
  placement text not null default 'home' check (placement in ('home','inner')),
  title text not null default '',
  image text not null,
  image_mobile text,
  link text,
  sort_order int not null default 0,
  published boolean not null default true,
  start_date date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.banners enable row level security;
