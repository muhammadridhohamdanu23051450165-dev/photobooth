import { useState } from 'react';
import { Cloud, CloudOff, Download, Heart, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { FRAMES } from '../data/frames';
import { getClientId } from '../lib/supabase';

export default function GalleryView({
  items,
  mode,
  loading,
  error,
  onRefresh,
  onLike,
  onDelete,
  onOpenSupabase,
  onGoStudio,
}) {
  const [filterFrame, setFilterFrame] = useState('all');
  const [selected, setSelected] = useState(null);
  const clientId = getClientId();

  const filtered = filterFrame === 'all' ? items : items.filter((it) => it.frame_id === filterFrame);

  const handleDownload = async (photo) => {
    try {
      const response = await fetch(photo.image_url);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mochibooth-${photo.frame_id || 'strip'}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      window.open(photo.image_url, '_blank');
    }
  };

  const usedFrameIds = Array.from(new Set(items.map((i) => i.frame_id))).filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="cute-card flex flex-col justify-between gap-4 rounded-[28px] bg-gradient-to-r from-[#fff0f6] via-[#f5efff] to-[#e7fbf2] p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#2b2135]">Galeri Photobooth</h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full border-2 border-[#2b2135] px-2.5 py-0.5 text-[11px] font-extrabold ${
                mode === 'supabase' ? 'bg-[#a8efd1] text-[#155e42]' : 'bg-[#ffe799] text-[#5c3c08]'
              }`}
            >
              {mode === 'supabase' ? (
                <>
                  <Cloud className="h-3 w-3" /> Cloud Supabase
                </>
              ) : (
                <>
                  <CloudOff className="h-3 w-3" /> Mode Lokal
                </>
              )}
            </span>
          </div>
          <p className="text-xs font-medium text-[#6c5875] sm:text-sm">
            {mode === 'supabase'
              ? 'Semua jepretan yang kamu simpan langsung tersimpan aman di Supabase Storage & Database.'
              : 'Saat ini foto disimpan sementara di browser ini. Hubungkan Supabase agar foto bisa diakses dari semua perangkat!'}
          </p>
          {error && (
            <p className="text-xs font-bold text-[#c92a4f]">Catatan: {error}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="cute-pill flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#2b2135]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={onOpenSupabase}
            className="cute-btn flex items-center gap-1.5 rounded-full bg-[#ff5d9e] px-4 py-2 text-xs font-bold text-white"
          >
            <Cloud className="h-3.5 w-3.5" />
            {mode === 'supabase' ? 'Atur Supabase' : 'Hubungkan Supabase'}
          </button>
        </div>
      </div>

      {/* Filter pills */}
      {usedFrameIds.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 cute-scroll">
          <button
            type="button"
            onClick={() => setFilterFrame('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filterFrame === 'all'
                ? 'border-2 border-[#2b2135] bg-[#2b2135] text-white'
                : 'border-2 border-[#2b2135]/15 bg-white text-[#5e4d66]'
            }`}
          >
            Semua ({items.length})
          </button>
          {usedFrameIds.map((fid) => {
            const frame = FRAMES.find((f) => f.id === fid);
            return (
              <button
                key={fid}
                type="button"
                onClick={() => setFilterFrame(fid)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  filterFrame === fid
                    ? 'border-2 border-[#2b2135] bg-[#ff5d9e] text-white'
                    : 'border-2 border-[#2b2135]/15 bg-white text-[#5e4d66]'
                }`}
              >
                {frame ? `${frame.emoji} ${frame.name}` : fid}
              </button>
            );
          })}
        </div>
      )}

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="cute-card flex flex-col items-center justify-center gap-3 rounded-[28px] bg-white/90 px-6 py-16 text-center">
          <div className="animate-float-slow flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-[#2b2135] bg-[#ffe7f1] text-4xl shadow-[0_5px_0_#2b2135]">
            🌷
          </div>
          <h3 className="font-display text-xl font-bold text-[#2b2135]">Belum ada foto di galeri</h3>
          <p className="max-w-md text-xs font-medium text-[#7a6480] sm:text-sm">
            Ambil pose paling lucu di Studio, hias dengan frame & stiker, lalu tekan <strong>Simpan Supabase / Simpan Galeri</strong>!
          </p>
          <button
            type="button"
            onClick={onGoStudio}
            className="cute-btn mt-1 flex items-center gap-2 rounded-full bg-[#ff5d9e] px-5 py-2.5 text-sm font-bold text-white"
          >
            <Sparkles className="h-4 w-4" /> Buka Studio Foto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((photo) => {
            const frame = FRAMES.find((f) => f.id === photo.frame_id);
            const isMine = !photo.client_id || photo.client_id === clientId || photo.isLocal;
            return (
              <div
                key={photo.id}
                className="cute-card group flex flex-col overflow-hidden rounded-3xl bg-white transition hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => setSelected(photo)}
                  className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-[#fff4f8] p-2.5"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption || 'MochiBooth photo'}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {photo.resolution_label && (
                    <span className="absolute right-2 top-2 rounded-full bg-[#2b2135]/75 px-2 py-0.5 text-[10px] font-bold text-white">
                      {photo.resolution_label}
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between gap-2 border-t-2 border-[#2b2135]/10 p-3">
                  <div>
                    <div className="truncate text-xs font-extrabold text-[#2b2135]">
                      {photo.caption || frame?.titleDefault || 'Cute Strip ♡'}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[10.5px] font-semibold text-[#8a7294]">
                      <span>{frame ? `${frame.emoji} ${frame.name}` : photo.frame_id}</span>
                      <span>
                        {new Date(photo.created_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onLike(photo)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#ffe8f1] px-2.5 py-1 text-[11px] font-extrabold text-[#e63f83] transition hover:bg-[#ffd1e3]"
                    >
                      <Heart className="h-3 w-3 fill-[#ff5d9e] text-[#ff5d9e]" />
                      {photo.likes || 0}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownload(photo)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6dcff] text-[#341f6b] hover:bg-[#d5c6ff]"
                        title="Download"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      {isMine && (
                        <button
                          type="button"
                          onClick={() => onDelete(photo)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ffe4ea] text-[#c92a4f] hover:bg-[#ffc8d4]"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2135]/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cute-card animate-pop-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-white"
          >
            <div className="flex items-center justify-between border-b-2 border-[#2b2135]/10 px-4 py-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#2b2135]">
                  {selected.caption || 'MochiBooth Strip'}
                </h3>
                <p className="font-mono text-[11px] font-semibold text-[#7a6480]">
                  {selected.width && selected.height
                    ? `${selected.width} × ${selected.height}px`
                    : selected.resolution_label || 'HD'}
                  {' · '}
                  {new Date(selected.created_at).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cute-pill flex h-8 w-8 items-center justify-center rounded-full bg-[#fff0f6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#fdf4f8] p-4">
              <img
                src={selected.image_url}
                alt={selected.caption || 'Preview'}
                className="max-h-[65vh] w-auto rounded-2xl border-2 border-[#2b2135]/15 shadow-lg"
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t-2 border-[#2b2135]/10 px-4 py-3">
              <button
                type="button"
                onClick={() => onLike(selected)}
                className="cute-pill flex items-center gap-1.5 rounded-full bg-[#ffe8f1] px-4 py-2 text-xs font-extrabold text-[#e63f83]"
              >
                <Heart className="h-4 w-4 fill-[#ff5d9e] text-[#ff5d9e]" />
                {selected.likes || 0} Suka
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selected)}
                className="cute-btn flex items-center gap-1.5 rounded-full bg-[#ff5d9e] px-5 py-2 text-xs font-extrabold text-white"
              >
                <Download className="h-4 w-4" /> Download Resolusi Penuh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
