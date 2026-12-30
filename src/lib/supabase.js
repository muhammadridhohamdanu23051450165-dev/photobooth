import { createClient } from '@supabase/supabase-js';

const STORAGE_CONFIG_KEY = 'mochibooth_supabase_config';
const LOCAL_GALLERY_KEY = 'mochibooth_local_gallery';
const CLIENT_ID_KEY = 'mochibooth_client_id';
const BUCKET_NAME = 'photobooth-photos';
const TABLE_NAME = 'photos';

export function getClientId() {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = 'mb_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

export function getSupabaseConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.url && parsed?.anonKey) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim(), source: 'browser' };
      }
    }
  } catch {
    // ignore storage errors
  }

  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (envUrl && envKey && !envUrl.includes('YOUR_PROJECT_ID')) {
    return { url: envUrl.trim(), anonKey: envKey.trim(), source: 'env' };
  }
  return null;
}

export function saveSupabaseConfig(url, anonKey) {
  if (!url || !anonKey) {
    localStorage.removeItem(STORAGE_CONFIG_KEY);
    cachedClient = null;
    cachedKey = '';
    return;
  }
  localStorage.setItem(
    STORAGE_CONFIG_KEY,
    JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
  );
  cachedClient = null;
  cachedKey = '';
}

export function clearSupabaseConfig() {
  localStorage.removeItem(STORAGE_CONFIG_KEY);
  cachedClient = null;
  cachedKey = '';
}

let cachedClient = null;
let cachedKey = '';

export function getSupabaseClient() {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  const key = `${cfg.url}::${cfg.anonKey}`;
  if (!cachedClient || cachedKey !== key) {
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: false },
    });
    cachedKey = key;
  }
  return cachedClient;
}

export async function testSupabaseConnection(url, anonKey) {
  try {
    const client = createClient(url.trim(), anonKey.trim(), {
      auth: { persistSession: false },
    });
    const { error } = await client.from(TABLE_NAME).select('id').limit(1);
    if (error) {
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return {
          ok: false,
          message:
            'Koneksi berhasil, tetapi tabel "photos" belum dibuat. Silakan jalankan file supabase/schema.sql di SQL Editor Supabase Anda.',
        };
      }
      return { ok: false, message: error.message };
    }
    return { ok: true, message: 'Terhubung ke Supabase & tabel photos siap digunakan!' };
  } catch (err) {
    return { ok: false, message: err.message || 'URL atau Anon Key tidak valid.' };
  }
}

// Local gallery helpers (fallback so the app feels complete immediately)
function readLocalGallery() {
  try {
    const raw = localStorage.getItem(LOCAL_GALLERY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalGallery(items) {
  try {
    // keep at most 18 local compressed previews to stay safely within localStorage quota
    localStorage.setItem(LOCAL_GALLERY_KEY, JSON.stringify(items.slice(0, 18)));
    return true;
  } catch {
    return false;
  }
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function fetchGalleryPhotos() {
  const client = getSupabaseClient();
  if (!client) {
    return { mode: 'local', items: readLocalGallery(), error: null };
  }

  try {
    const { data, error } = await client
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) throw error;
    return { mode: 'supabase', items: data || [], error: null };
  } catch (err) {
    return {
      mode: 'local',
      items: readLocalGallery(),
      error: err.message || 'Gagal memuat galeri Supabase',
    };
  }
}

export async function uploadPhotoToGallery({
  blob,
  format = 'image/png',
  caption = '',
  frameId,
  layoutId,
  filterId,
  resolutionLabel,
  width,
  height,
}) {
  const client = getSupabaseClient();
  const clientId = getClientId();
  const ext = format === 'image/jpeg' ? 'jpg' : 'png';

  if (!client) {
    const dataUrl = await blobToDataURL(blob);
    const entry = {
      id: 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      image_url: dataUrl,
      storage_path: '',
      caption: caption || '',
      frame_id: frameId,
      layout_id: layoutId,
      filter_id: filterId,
      resolution_label: resolutionLabel,
      width,
      height,
      likes: 0,
      client_id: clientId,
      created_at: new Date().toISOString(),
      isLocal: true,
    };
    const current = readLocalGallery();
    const ok = writeLocalGallery([entry, ...current]);
    if (!ok) {
      throw new Error('Memori browser penuh. Hubungkan Supabase agar bisa menyimpan foto tanpa batas!');
    }
    return { mode: 'local', item: entry };
  }

  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
  const filePath = `strips/${fileName}`;

  const { error: uploadErr } = await client.storage
    .from(BUCKET_NAME)
    .upload(filePath, blob, {
      contentType: format,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Upload storage gagal: ${uploadErr.message}`);
  }

  const { data: urlData } = client.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  const publicUrl = urlData?.publicUrl;

  const { data: inserted, error: insertErr } = await client
    .from(TABLE_NAME)
    .insert({
      image_url: publicUrl,
      storage_path: filePath,
      caption: caption || '',
      frame_id: frameId,
      layout_id: layoutId,
      filter_id: filterId,
      resolution_label: resolutionLabel,
      width,
      height,
      likes: 0,
      client_id: clientId,
    })
    .select()
    .single();

  if (insertErr) {
    // Cleanup uploaded file if DB insert fails
    await client.storage.from(BUCKET_NAME).remove([filePath]).catch(() => {});
    throw new Error(`Simpan database gagal: ${insertErr.message}`);
  }

  return { mode: 'supabase', item: inserted };
}

export async function likeGalleryPhoto(photo) {
  const client = getSupabaseClient();
  if (!client || photo.isLocal) {
    const list = readLocalGallery();
    const updated = list.map((p) =>
      p.id === photo.id ? { ...p, likes: (p.likes || 0) + 1 } : p
    );
    writeLocalGallery(updated);
    return (photo.likes || 0) + 1;
  }

  const { data, error } = await client.rpc('increment_photo_likes', { photo_id: photo.id });
  if (!error && typeof data === 'number') return data;

  // Fallback direct update if RPC isn't installed
  const nextLikes = (photo.likes || 0) + 1;
  await client.from(TABLE_NAME).update({ likes: nextLikes }).eq('id', photo.id);
  return nextLikes;
}

export async function deleteGalleryPhoto(photo) {
  const client = getSupabaseClient();
  if (!client || photo.isLocal) {
    const list = readLocalGallery().filter((p) => p.id !== photo.id);
    writeLocalGallery(list);
    return true;
  }

  if (photo.storage_path) {
    await client.storage.from(BUCKET_NAME).remove([photo.storage_path]).catch(() => {});
  }
  const { error } = await client.from(TABLE_NAME).delete().eq('id', photo.id);
  if (error) throw new Error(error.message);
  return true;
}

export const SUPABASE_SQL_SNIPPET = `-- Jalankan di Supabase Dashboard -> SQL Editor -> New Query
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

alter table public.photos enable row level security;
create policy "MochiBooth public read photos" on public.photos for select using (true);
create policy "MochiBooth public insert photos" on public.photos for insert with check (true);
create policy "MochiBooth public update likes" on public.photos for update using (true) with check (true);
create policy "MochiBooth public delete photos" on public.photos for delete using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photobooth-photos', 'photobooth-photos', true, 15728640, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = true;

create policy "MochiBooth storage read" on storage.objects for select using (bucket_id = 'photobooth-photos');
create policy "MochiBooth storage insert" on storage.objects for insert with check (bucket_id = 'photobooth-photos');
create policy "MochiBooth storage delete" on storage.objects for delete using (bucket_id = 'photobooth-photos');`;
