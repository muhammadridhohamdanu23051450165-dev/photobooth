# 📸 MochiBooth — Photobooth Lucu & Aesthetic

Website photobooth sederhana, responsif (nyaman di **laptop & handphone**), penuh **15 desain frame lucu & aesthetic**, **8 format layout**, **11 filter**, **stiker interaktif geser-bebas**, pilihan **download resolusi tinggi sampai Print 4K**, serta siap terhubung langsung ke **GitHub** dan **Supabase**.

---

## ✨ Fitur Utama

- **15 Desain Frame Vektor HD**: Strawberry Milk, Coquette Ribbon, Y2K Cyber OS, Matcha Cream, Classic 35mm, Cloud Dream, Butter Picnic, Mochi Times (Newspaper), Starry Night, Cherry Diner, Grape Soda, Peach Bento, Kraft Journal, Seoul Minimal, dan Warna Custom!
- **8 Layout Populer**: Strip 4-Cut, Strip 3-Cut, Duo 2-Cut, Grid 2×2, Poster 6-Cut, Big Polaroid, Story Kolase, dan Postcard 4.
- **Kamera + Unggah Foto**:
  - Support kamera depan & belakang di HP.
  - Timer hitung mundur (`Off / 3d / 5d / 10d`), tombol Mirror, suara shutter lembut, efek flash.
  - Mode **Auto-Foto** (jepret otomatis sesuai jumlah slot) atau foto ulang per slot.
  - Bisa juga **unggah foto dari galeri** jika kamera tidak tersedia.
- **11 Filter Aesthetic**: Original, Soft Glow, Peach Milk, Seoul Cool, Rose Kiss, Matcha, 90s Film, Golden, Y2K Pop, Mono B&W, Soft Gray.
- **Stiker & Stempel Interaktif**: Tambah stiker lucu/Y2K/badge, lalu **geser, perbesar/perkecil, putar, balik, duplikat, atau hapus** langsung di preview.
- **Download Resolusi Tinggi**:
  - `HD Sosmed` (1280px)
  - `Full HD+` (1920px)
  - `Ultra HD` (2560px)
  - `Print 4K` (3400px — siap cetak!)
  - Pilihan format `PNG` (ultra tajam) atau `JPG` (hemat ukuran), plus tombol **Bagikan** di HP.
- **Terintegrasi Supabase (Tanpa Login Wajib)**:
  - Simpan hasil jepretan langsung ke Supabase Storage (`photobooth-photos`) & tabel database (`public.photos`).
  - Galeri foto lengkap dengan filter frame, tombol suka (like), preview fullscreen, download ulang, dan hapus.
  - Sebelum kredensial Supabase diisi, aplikasi tetap berjalan mulus dalam **Mode Lokal**.

---

## 🚀 Cara Menjalankan di Komputer

```bash
npm install
npm run dev
```

Lalu buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

---

## ☁️ Cara Menghubungkan ke Supabase

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor** → **New Query**, salin seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql), lalu klik **Run**.
   *(Ini otomatis membuat tabel `photos`, fungsi `increment_photo_likes`, storage bucket `photobooth-photos`, dan policy publik).*
3. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**.
4. Kamu bisa menghubungkannya dengan salah satu dari 2 cara:
   - **Cara Cepat (Langsung dari Website):** Klik tombol **Hubungkan Cloud** di pojok kanan atas website MochiBooth → tempel URL & Anon Key → klik **Simpan & Tes Koneksi**.
   - **Cara Permanen (File `.env`):** Salin `.env.example` menjadi `.env`, lalu isi:
     ```env
     VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
     VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
     ```

---

## 🐙 Cara Menghubungkan ke GitHub & Auto-Deploy

Project ini sudah di-`git init` dan dilengkapi workflow GitHub Actions (`.github/workflows/deploy.yml`).

1. Buat repository baru di GitHub (misalnya `mochibooth`).
2. Hubungkan dan push dari terminal:
   ```bash
   git remote add origin https://github.com/USERNAME/mochibooth.git
   git branch -M main
   git push -u origin main
   ```
3. *(Opsional — untuk auto-deploy GitHub Pages dengan Supabase)*:
   - Di repository GitHub buka **Settings → Secrets and variables → Actions** → tambahkan:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Buka **Settings → Pages → Build and deployment → Source** → pilih **GitHub Actions**.
   - Setiap kali kamu `git push` ke `main`, website otomatis ter-deploy dan bisa dibuka di laptop & HP lewat HTTPS (kamera HP wajib HTTPS!).

> **Tips:** Kamu juga bisa langsung import repository GitHub ini ke **Vercel** atau **Netlify** (isi env `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di dashboard-nya) untuk URL HTTPS instan!

---

## 📁 Struktur Project

```text
mochibooth/
├── .github/workflows/deploy.yml   # Auto-deploy GitHub Pages
├── supabase/schema.sql            # SQL setup tabel & Storage bucket
├── .env.example                   # Contoh environment variable
└── src/
    ├── components/
    │   ├── CameraStage.jsx        # Kamera live, timer, flash, upload
    │   ├── ControlPanel.jsx       # Panel frame, layout, filter, stiker, export
    │   ├── FramePreview.jsx       # Preview interaktif + drag-and-drop stiker
    │   ├── GalleryView.jsx        # Galeri Supabase / lokal + like & lightbox
    │   ├── Navbar.jsx             # Navigasi responsif & status cloud
    │   ├── SupabaseModal.jsx      # Modal koneksi Supabase langsung dari UI
    │   └── TemplateShowcase.jsx   # Galeri 15 desain frame lucu
    ├── data/
    │   ├── filters.js             # 11 filter aesthetic
    │   ├── frames.js              # 15 tema frame lucu & warna custom
    │   ├── layouts.js             # 8 layout & preset resolusi s/d 4K
    │   └── stickers.js            # Stiker emoji & stempel badge
    ├── lib/
    │   └── supabase.js            # Client Supabase + fallback lokal
    └── utils/
        ├── renderPhotobooth.js    # Mesin gambar canvas vektor resolusi tinggi
        └── sound.js               # Efek suara countdown & shutter Web Audio
```
