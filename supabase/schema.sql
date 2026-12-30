-- =====================================================================
-- MochiBooth - Supabase Database & Storage Setup
-- Jalankan SQL ini di: Supabase Dashboard -> SQL Editor -> New Query
-- =====================================================================

-- 1. Buat tabel photos untuk menyimpan metadata galeri photobooth
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text not null,
  caption text default ''::text,
  frame_id text not null default 'strawberry-milk',
  layout_id text not null default 'strip-4',
  filter_id text not null default 'original',
  resolution_label text not null default 'Full HD+',
  width integer,
  height integer,
  likes integer not null default 0,
  client_id text,
  created_at timestamptz not null default now()
);

-- Index untuk sorting terbaru
create index if not exists photos_created_at_idx on public.photos (created_at desc);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.photos enable row level security;

-- Policy publik: semua pengunjung bisa melihat, mengunggah, like, dan menghapus foto sesi mereka
drop policy if exists "MochiBooth public read photos" on public.photos;
create policy "MochiBooth public read photos"
  on public.photos for select
  using (true);

drop policy if exists "MochiBooth public insert photos" on public.photos;
create policy "MochiBooth public insert photos"
  on public.photos for insert
  with check (true);

drop policy if exists "MochiBooth public update likes" on public.photos;
create policy "MochiBooth public update likes"
  on public.photos for update
  using (true)
  with check (true);

drop policy if exists "MochiBooth public delete photos" on public.photos;
create policy "MochiBooth public delete photos"
  on public.photos for delete
  using (true);

-- 3. Fungsi RPC aman untuk increment likes secara atomik
create or replace function public.increment_photo_likes(photo_id uuid)
returns integer
language plpgsql
security definer
as $$
declare
  new_likes integer;
begin
  update public.photos
  set likes = likes + 1
  where id = photo_id
  returning likes into new_likes;
  return coalesce(new_likes, 0);
end;
$$;

-- 4. Buat Storage Bucket publik: photobooth-photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photobooth-photos',
  'photobooth-photos',
  true,
  15728640, -- 15 MB per foto (cukup untuk resolusi 4K PNG/JPG)
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 15728640,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

-- 5. Storage Policies untuk bucket photobooth-photos
drop policy if exists "MochiBooth storage read" on storage.objects;
create policy "MochiBooth storage read"
  on storage.objects for select
  using (bucket_id = 'photobooth-photos');

drop policy if exists "MochiBooth storage insert" on storage.objects;
create policy "MochiBooth storage insert"
  on storage.objects for insert
  with check (bucket_id = 'photobooth-photos');

drop policy if exists "MochiBooth storage delete" on storage.objects;
create policy "MochiBooth storage delete"
  on storage.objects for delete
  using (bucket_id = 'photobooth-photos');
