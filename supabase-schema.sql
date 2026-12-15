-- KODAMIN Supabase setup. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.books (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 1 and 180),
 author text, description text, category text not null default 'كتب متنوعة',
 language text not null default 'العربية', level text,
 pdf_path text not null, cover_path text,
 download_allowed boolean not null default false,
 is_published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.books enable row level security;
drop policy if exists "Published books are readable" on public.books;
create policy "Published books are readable" on public.books for select to anon, authenticated using (is_published = true);
drop policy if exists "Admins can read all books" on public.books;
create policy "Admins can read all books" on public.books for select to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');
drop policy if exists "Admins can insert books" on public.books;
create policy "Admins can insert books" on public.books for insert to authenticated with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
drop policy if exists "Admins can update books" on public.books;
create policy "Admins can update books" on public.books for update to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
drop policy if exists "Admins can delete books" on public.books;
create policy "Admins can delete books" on public.books for delete to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('kodamin-books','kodamin-books',false,31457280,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=31457280,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Readers can access published book files" on storage.objects;
create policy "Readers can access published book files" on storage.objects for select to anon,authenticated using (
 bucket_id='kodamin-books' and exists (
  select 1 from public.books b where b.is_published=true and (b.pdf_path=storage.objects.name or b.cover_path=storage.objects.name)
 )
);
drop policy if exists "Admins can upload KODAMIN files" on storage.objects;
create policy "Admins can upload KODAMIN files" on storage.objects for insert to authenticated with check (
 bucket_id='kodamin-books' and (auth.jwt()->'app_metadata'->>'role')='admin' and split_part(name,'/',1)=auth.uid()::text
);
drop policy if exists "Admins can update KODAMIN files" on storage.objects;
create policy "Admins can update KODAMIN files" on storage.objects for update to authenticated using (
 bucket_id='kodamin-books' and (auth.jwt()->'app_metadata'->>'role')='admin' and split_part(name,'/',1)=auth.uid()::text
) with check (
 bucket_id='kodamin-books' and (auth.jwt()->'app_metadata'->>'role')='admin' and split_part(name,'/',1)=auth.uid()::text
);
drop policy if exists "Admins can delete KODAMIN files" on storage.objects;
create policy "Admins can delete KODAMIN files" on storage.objects for delete to authenticated using (
 bucket_id='kodamin-books' and (auth.jwt()->'app_metadata'->>'role')='admin' and split_part(name,'/',1)=auth.uid()::text
);
