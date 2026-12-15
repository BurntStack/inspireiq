-- Run this in the Supabase SQL Editor after creating the admin user in
-- Authentication > Users with email inspire@admin.com.

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.site_admins
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

insert into public.site_admins (user_id)
select id from auth.users where lower(email) = 'inspire@admin.com'
on conflict (user_id) do nothing;

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('hero', 'hero_mobile', 'result', 'review', 'faq', 'highlight', 'paper', 'poster', 'video', 'gallery', 'why_feature', 'metric', 'testimonial', 'review_summary')),
  title text not null,
  description text not null default '',
  image_url text,
  gender text check (gender in ('male', 'female')),
  board text,
  class_level text,
  subject text,
  exam_name text,
  result_year integer,
  result_score numeric(7,2),
  result_total numeric(7,2),
  rating integer check (rating between 1 and 5),
  source_url text,
  sort_order integer not null default 0,
  page_path text,
  preset_id text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.site_content add column if not exists gender text;
alter table public.site_content add column if not exists board text;
alter table public.site_content add column if not exists class_level text;
alter table public.site_content add column if not exists subject text;
alter table public.site_content add column if not exists exam_name text;
alter table public.site_content add column if not exists result_year integer;
alter table public.site_content add column if not exists result_score numeric(7,2);
alter table public.site_content add column if not exists result_total numeric(7,2);
alter table public.site_content add column if not exists rating integer;
alter table public.site_content add column if not exists source_url text;
alter table public.site_content add column if not exists sort_order integer not null default 0;
alter table public.site_content add column if not exists page_path text;
alter table public.site_content add column if not exists preset_id text;
create unique index if not exists site_faq_preset_page_unique
  on public.site_content (page_path, preset_id)
  where kind = 'faq' and preset_id is not null;
alter table public.site_content drop constraint if exists site_content_kind_check;
alter table public.site_content add constraint site_content_kind_check check (kind in ('hero', 'hero_mobile', 'result', 'review', 'faq', 'highlight', 'paper', 'poster', 'video', 'gallery', 'why_feature', 'metric', 'testimonial', 'review_summary'));
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

drop policy if exists "Public read published content" on public.site_content;
create policy "Public read published content" on public.site_content
  for select to anon, authenticated using (published = true);
drop policy if exists "Owner manages site content" on public.site_content;
drop policy if exists "Admins read all content" on public.site_content;
create policy "Admins read all content" on public.site_content
  for select to authenticated using ((select public.is_site_admin()));
drop policy if exists "Admins add content" on public.site_content;
create policy "Admins add content" on public.site_content
  for insert to authenticated with check ((select public.is_site_admin()));
drop policy if exists "Admins update content" on public.site_content;
create policy "Admins update content" on public.site_content
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
drop policy if exists "Admins delete content" on public.site_content;
create policy "Admins delete content" on public.site_content
  for delete to authenticated using ((select public.is_site_admin()));

-- Text and image changes to existing page sections. Deleting a row restores
-- the original value included in the website build.
create table if not exists public.site_page_edits (
  page_path text not null,
  field_key text not null,
  field_type text not null check (field_type in ('text', 'image', 'alt')),
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (page_path, field_key)
);
alter table public.site_page_edits enable row level security;
grant select on public.site_page_edits to anon, authenticated;
grant insert, update, delete on public.site_page_edits to authenticated;
drop policy if exists "Public read page edits" on public.site_page_edits;
create policy "Public read page edits" on public.site_page_edits
  for select to anon, authenticated using (true);
drop policy if exists "Admins add page edits" on public.site_page_edits;
create policy "Admins add page edits" on public.site_page_edits
  for insert to authenticated with check ((select public.is_site_admin()));
drop policy if exists "Admins update page edits" on public.site_page_edits;
create policy "Admins update page edits" on public.site_page_edits
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
drop policy if exists "Admins delete page edits" on public.site_page_edits;
create policy "Admins delete page edits" on public.site_page_edits
  for delete to authenticated using ((select public.is_site_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public view site media" on storage.objects;
create policy "Public view site media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'site-media');
drop policy if exists "Owner uploads site media" on storage.objects;
drop policy if exists "Admins upload site media" on storage.objects;
create policy "Admins upload site media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and (select public.is_site_admin()));
drop policy if exists "Admins delete site media" on storage.objects;
create policy "Admins delete site media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-media' and (select public.is_site_admin()));

-- Enquiries may be submitted publicly, but only the admin can read or manage them.
create table if not exists public.site_leads (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(trim(parent_name)) between 1 and 80),
  phone text not null check (phone ~ '^\+91[6-9][0-9]{9}$'),
  student_class text not null check (char_length(student_class) between 1 and 60),
  subject text not null check (char_length(subject) between 1 and 80),
  preferred_time text not null check (char_length(preferred_time) between 1 and 80),
  source text not null check (source in ('contact', 'dialog')),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.site_leads drop constraint if exists site_leads_phone_check;
update public.site_leads set phone = '+91' || phone where phone ~ '^[6-9][0-9]{9}$';
alter table public.site_leads add constraint site_leads_phone_check check (phone ~ '^\+91[6-9][0-9]{9}$');
alter table public.site_leads enable row level security;
revoke all on public.site_leads from anon, authenticated;
grant insert (parent_name, phone, student_class, subject, preferred_time, source)
  on public.site_leads to anon, authenticated;
grant select, update, delete on public.site_leads to authenticated;

drop policy if exists "Visitors submit enquiries" on public.site_leads;
create policy "Visitors submit enquiries" on public.site_leads
  for insert to anon, authenticated with check (status = 'new');
drop policy if exists "Admins read enquiries" on public.site_leads;
create policy "Admins read enquiries" on public.site_leads
  for select to authenticated using ((select public.is_site_admin()));
drop policy if exists "Admins update enquiries" on public.site_leads;
create policy "Admins update enquiries" on public.site_leads
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
drop policy if exists "Admins delete enquiries" on public.site_leads;
create policy "Admins delete enquiries" on public.site_leads
  for delete to authenticated using ((select public.is_site_admin()));
