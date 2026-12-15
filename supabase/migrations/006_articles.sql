-- GĐ7: Bài viết và danh mục bài viết. Chạy lại an toàn.
create table if not exists public.article_categories (
  id int primary key,
  name text not null,
  tag text not null unique,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.article_categories enable row level security;

create table if not exists public.articles (
  id int primary key,
  title text not null,
  category_id int references public.article_categories(id) on delete restrict,
  cover text,
  excerpt text,
  content text not null default '',
  published boolean not null default false,
  published_at date not null default current_date,
  seo_title text,
  seo_description text,
  products int[] not null default '{}',
  industries int[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.articles enable row level security;
create index if not exists articles_published_idx on public.articles (published, published_at desc);
