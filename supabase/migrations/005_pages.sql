-- GĐ5: Trang tĩnh (about, privacy, terms, support). Chạy lại an toàn.
create table if not exists public.pages (
  slug text primary key check (slug in ('about','privacy','terms','support')),
  title text not null default '',
  content text not null default '',
  extra jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  seo_title text,
  seo_description text,
  updated_at timestamptz not null default now()
);
alter table public.pages enable row level security;
-- Dòng mặc định (about trống = dùng bố cục hiện tại; privacy/terms là bản nháp mẫu, chưa đăng; support = 3 thẻ hiện tại)
-- xem nội dung đầy đủ trong bản đã chạy trên Supabase (migration pages_table).
