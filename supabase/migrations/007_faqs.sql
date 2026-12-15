-- GĐ8b: Câu hỏi thường gặp (FAQ). Chạy lại an toàn.
create table if not exists public.faqs (
  id int primary key,
  question text not null,
  answer text not null default '',
  product_id int,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.faqs enable row level security;
