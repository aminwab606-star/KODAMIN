-- KODAMIN : schéma de la base de données et du stockage
-- À exécuter une seule fois dans l'éditeur SQL de Supabase.

-- ============ Administrateurs ============
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ============ Catégories (personnalisables) ============
create table if not exists public.book_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

insert into public.book_categories (slug, name) values
  ('law', 'كتب القانون'),
  ('science', 'كتب العلوم'),
  ('math', 'كتب الرياضيات'),
  ('languages', 'كتب اللغات'),
  ('history-geography', 'كتب التاريخ والجغرافيا'),
  ('literature', 'كتب الأدب والروايات'),
  ('self-development', 'كتب التنمية الذاتية'),
  ('university', 'كتب الجامعة'),
  ('baccalaureate', 'كتب البكالوريا'),
  ('misc', 'كتب متنوعة')
on conflict (slug) do nothing;

-- ============ Livres ============
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  category_slug text not null references public.book_categories(slug) on update cascade,
  language text not null default 'ar',
  level text not null default 'other',
  pdf_path text not null,
  cover_path text,
  file_size_bytes bigint,
  allow_download boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_created_at_idx on public.books (created_at desc);
create index if not exists books_category_idx on public.books (category_slug);

-- ============ المفضلة وآخر صفحة مقروءة (لكل مستخدم مسجّل) ============
create table if not exists public.book_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table if not exists public.reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  last_page integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

-- ============ RLS ============
alter table public.admin_users enable row level security;
alter table public.book_categories enable row level security;
alter table public.books enable row level security;
alter table public.book_favorites enable row level security;
alter table public.reading_progress enable row level security;

create policy "admins read admin_users" on public.admin_users
  for select using (public.is_admin());

create policy "categories readable by all" on public.book_categories
  for select using (true);
create policy "admins manage categories" on public.book_categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "visible books readable by all" on public.books
  for select using (is_visible or public.is_admin());
create policy "admins manage books" on public.books
  for all using (public.is_admin()) with check (public.is_admin());

create policy "users manage own favorites" on public.book_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage own progress" on public.reading_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============ Stockage ============
-- Bucket privé pour les PDF (accès uniquement via URL signées côté serveur)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books-pdf', 'books-pdf', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800,
  allowed_mime_types = array['application/pdf'];

-- Bucket public pour les couvertures (images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-covers', 'book-covers', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "admins manage pdf files" on storage.objects
  for all using (bucket_id = 'books-pdf' and public.is_admin())
  with check (bucket_id = 'books-pdf' and public.is_admin());

create policy "covers readable by all" on storage.objects
  for select using (bucket_id = 'book-covers');
create policy "admins manage covers" on storage.objects
  for all using (bucket_id = 'book-covers' and public.is_admin())
  with check (bucket_id = 'book-covers' and public.is_admin());

-- ============ Pour devenir administrateur ============
-- 1) Créez votre compte dans Authentication > Users (email + mot de passe).
-- 2) Exécutez ensuite (remplacez l'UUID par le vôtre) :
--    insert into public.admin_users (user_id) values ('VOTRE-UUID-ICI');


-- Allow public readers to obtain signed URLs for PDFs belonging to visible books.
-- The bucket remains private; only the app can mint short-lived signed URLs.
drop policy if exists "visible PDFs readable by readers" on storage.objects;
create policy "visible PDFs readable by readers" on storage.objects
  for select using (
    bucket_id = 'books-pdf'
    and exists (
      select 1 from public.books
      where public.books.pdf_path = storage.objects.name
        and public.books.is_visible = true
    )
  );
