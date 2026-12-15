-- HunterLab: tạo bảng cho trang quản trị.
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ file này → Run.
-- Chạy lại nhiều lần cũng không sao (không làm mất dữ liệu).

create table if not exists categories (
  id int primary key,
  tag text not null unique,
  name text not null,
  description text,
  show_in_industries boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists industries (
  id int primary key,
  name text not null,
  icon text,
  cover text,
  app_desc text,
  app_items jsonb not null default '[]',
  published boolean not null default true,
  sort_order int not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists products (
  id int primary key,
  name text not null,
  image text,
  category_id int not null references categories(id) on delete restrict,
  industries int[] not null default '{}',
  description text,
  features jsonb not null default '[]',
  specifications jsonb not null default '[]',
  documents jsonb not null default '[]',
  assets jsonb not null default '[]',
  cta_label text,
  cta_href text,
  published boolean not null default true,
  sort_order int not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on products(category_id);

-- Bảo mật: bật RLS và KHÔNG tạo policy nào → người lạ không thể đọc/ghi
-- trực tiếp qua khóa công khai. Chỉ web của bạn (dùng service role key) mới truy cập được.
alter table categories enable row level security;
alter table industries enable row level security;
alter table products enable row level security;

-- Kho chứa ảnh và PDF (công khai để hiển thị trên web)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
