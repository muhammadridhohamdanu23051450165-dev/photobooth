import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Camera, CheckCircle2, Sparkles, Wand2 } from 'lucide-react';
import CameraStage from './components/CameraStage';
import ControlPanel from './components/ControlPanel';
import FramePreview from './components/FramePreview';
import GalleryView from './components/GalleryView';
import Navbar from './components/Navbar';
import SupabaseModal from './components/SupabaseModal';
import TemplateShowcase from './components/TemplateShowcase';
import { getExportDimensions, LAYOUTS } from './data/layouts';
import { FRAMES } from './data/frames';
import {
  deleteGalleryPhoto,
  fetchGalleryPhotos,
  getSupabaseConfig,
  likeGalleryPhoto,
  uploadPhotoToGallery,
} from './lib/supabase';
import { exportPhotoboothBlob, formatCuteDate } from './utils/renderPhotobooth';

export default function App() {
  const [activeTab, setActiveTab] = useState('studio');
  const [studioMode, setStudioMode] = useState('camera'); // mobile toggle: camera | preview
  const [activePanelTab, setActivePanelTab] = useState('frame');

  // Photobooth state
  const [layoutId, setLayoutId] = useState('strip-4');
  const [frameId, setFrameId] = useState('strawberry-milk');
  const [filterId, setFilterId] = useState('clean-rosy');
  const [bgMode, setBgMode] = useState('frame'); // frame | blur | original
  const [customColors, setCustomColors] = useState({
    bg: '#ffd6e8',
    accent: '#e84388',
    text: '#6b163b',
  });
  const [photos, setPhotos] = useState([]);
  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [stickers, setStickers] = useState([]);
  const [selectedStickerId, setSelectedStickerId] = useState(null);

  // Caption & export state
  const [caption, setCaption] = useState('');
  const [dateText, setDateText] = useState(formatCuteDate());
  const [showDate, setShowDate] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [resolutionId, setResolutionId] = useState('fhd');
  const [exportFormat, setExportFormat] = useState('image/png');
  const [isExporting, setIsExporting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Gallery & Supabase state
  const [supabaseConfig, setSupabaseConfig] = useState(() => getSupabaseConfig());
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryMode, setGalleryMode] = useState('local');
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryError, setGalleryError] = useState('');

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3200);
  }, []);

  const layout = useMemo(
    () => LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0],
    [layoutId]
  );
  const frame = useMemo(
    () => FRAMES.find((f) => f.id === frameId) || FRAMES[0],
    [frameId]
  );

  const filledCount = photos.slice(0, layout.count).filter(Boolean).length;

  const loadGallery = useCallback(async () => {
    setGalleryLoading(true);
    setGalleryError('');
    const result = await fetchGalleryPhotos();
    setGalleryItems(result.items);
    setGalleryMode(result.mode);
    if (result.error) setGalleryError(result.error);
    setGalleryLoading(false);
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery, supabaseConfig]);

  const handleSupabaseConfigChange = () => {
    setSupabaseConfig(getSupabaseConfig());
    loadGallery();
  };

  // Layout change adjusts slot index cleanly
  const handleChangeLayout = (newId) => {
    setLayoutId(newId);
    const next = LAYOUTS.find((l) => l.id === newId) || LAYOUTS[0];
    setActiveSlotIndex((prev) => Math.min(prev, next.count - 1));
  };

  // Capture photo into slot & advance cursor to next empty slot
  const handleCapturePhoto = useCallback(
    (slotIdx, dataUrl) => {
      setPhotos((prev) => {
        const next = [...prev];
        next[slotIdx] = dataUrl;
        // Find next empty slot
        const nextEmpty = Array.from({ length: layout.count }, (_, i) => i).find(
          (i) => i > slotIdx && !next[i]
        );
        const firstEmpty = Array.from({ length: layout.count }, (_, i) => i).find(
          (i) => !next[i]
        );
        if (nextEmpty !== undefined) setActiveSlotIndex(nextEmpty);
        else if (firstEmpty !== undefined) setActiveSlotIndex(firstEmpty);
        else {
          confetti({ particleCount: 55, spread: 68, origin: { y: 0.65 }, colors: ['#ff5d9e', '#ffe799', '#a8efd1', '#c9b6ff'] });
        }
        return next;
      });
    },
    [layout.count]
  );

  const handleUploadFiles = (files, startIdx) => {
    const readers = files.slice(0, layout.count).map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        })
    );
    Promise.all(readers).then((results) => {
      const valid = results.filter(Boolean);
      if (!valid.length) return;
      setPhotos((prev) => {
        const next = [...prev];
        let cursor = startIdx;
        valid.forEach((src) => {
          if (cursor < layout.count) {
            next[cursor] = src;
            cursor += 1;
          }
        });
        const firstEmpty = Array.from({ length: layout.count }, (_, i) => i).find((i) => !next[i]);
        setActiveSlotIndex(firstEmpty !== undefined ? firstEmpty : Math.min(cursor, layout.count - 1));
        return next;
      });
      showToast(`${valid.length} foto berhasil dimasukkan!`);
    });
  };

  const handleRemovePhoto = (idx) => {
    setPhotos((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
    setActiveSlotIndex(idx);
  };

  const handleClearAllPhotos = () => {
    setPhotos([]);
    setActiveSlotIndex(0);
    showToast('Semua slot foto direset.', 'info');
  };

  // Sticker actions
  const handleAddSticker = (item) => {
    const id = 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const jitterX = (Math.random() - 0.5) * 0.22;
    const jitterY = (Math.random() - 0.5) * 0.22;
    const newSticker = {
      ...item,
      id,
      x: Math.min(0.84, Math.max(0.16, 0.5 + jitterX)),
      y: Math.min(0.84, Math.max(0.16, 0.45 + jitterY)),
      scale: item.type === 'badge' ? 1 : 0.95,
      rotation: Math.round((Math.random() - 0.5) * 18),
      flipX: false,
    };
    setStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(id);
    setStudioMode('preview');
  };

  const handleUpdateSticker = useCallback((id, patch) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const handleDuplicateSticker = (id) => {
    setStickers((prev) => {
      const src = prev.find((s) => s.id === id);
      if (!src) return prev;
      const copy = {
        ...src,
        id: 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        x: Math.min(0.92, src.x + 0.06),
        y: Math.min(0.92, src.y + 0.05),
      };
      setSelectedStickerId(copy.id);
      return [...prev, copy];
    });
  };

  const handleDeleteSticker = (id) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  // Build render options helper
  const getRenderOptions = () => ({
    layoutId,
    frameId,
    filterId,
    photos: photos.slice(0, layout.count),
    stickers,
    caption,
    dateText,
    showDate,
    showWatermark,
    customColors,
    bgMode,
  });

  const handleDownload = async () => {
    if (filledCount === 0) return;
    setIsExporting(true);
    try {
      const dims = getExportDimensions(layout, resolutionId);
      const { blob, width, height } = await exportPhotoboothBlob(getRenderOptions(), {
        scale: dims.scale,
        format: exportFormat,
        quality: 0.94,
      });
      const ext = exportFormat === 'image/jpeg' ? 'jpg' : 'png';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donadbooth-${frameId}-${width}x${height}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1800);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.65 }, colors: ['#ff5d9e', '#ffe799', '#a8efd1', '#c9b6ff'] });
      showToast(`Foto berhasil di-download (${width}×${height}px)!`);
    } catch (err) {
      showToast(err.message || 'Gagal memproses download', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (filledCount === 0) return;
    setIsExporting(true);
    try {
      const dims = getExportDimensions(layout, resolutionId);
      const { blob } = await exportPhotoboothBlob(getRenderOptions(), {
        scale: dims.scale,
        format: 'image/png',
      });
      const file = new File([blob], `donadbooth-${frameId}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'DonadBooth Photo Strip',
          text: caption || 'Lihat hasil photobooth lucuku dari DonadBooth!',
          files: [file],
        });
      } else {
        await handleDownload();
        showToast('Perangkat ini tidak mendukung share langsung — foto sudah di-download!', 'info');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast('Tidak bisa membagikan foto.', 'error');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveToCloud = async () => {
    if (filledCount === 0) return;
    setIsUploading(true);
    try {
      const dims = getExportDimensions(layout, resolutionId);
      const { blob, width, height } = await exportPhotoboothBlob(getRenderOptions(), {
        scale: supabaseConfig ? dims.scale : Math.min(dims.scale, 1.4),
        format: supabaseConfig ? exportFormat : 'image/jpeg',
        quality: supabaseConfig ? 0.92 : 0.78,
      });

      const res = await uploadPhotoToGallery({
        blob,
        format: supabaseConfig ? exportFormat : 'image/jpeg',
        caption,
        frameId,
        layoutId,
        filterId,
        resolutionLabel: dims.label,
        width,
        height,
      });

      setGalleryItems((prev) => [res.item, ...prev]);
      setGalleryMode(res.mode);
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 }, colors: ['#a8efd1', '#ff5d9e', '#ffe799'] });
      showToast(
        res.mode === 'supabase'
          ? 'Tersimpan di Supabase Cloud Gallery!'
          : 'Tersimpan di Galeri Lokal! Hubungkan Supabase untuk cloud.'
      );
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan ke galeri', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLikePhoto = async (photo) => {
    const newLikes = await likeGalleryPhoto(photo);
    setGalleryItems((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, likes: newLikes } : p))
    );
  };

  const handleDeletePhoto = async (photo) => {
    try {
      await deleteGalleryPhoto(photo);
      setGalleryItems((prev) => prev.filter((p) => p.id !== photo.id));
      showToast('Foto dihapus dari galeri.', 'info');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus foto', 'error');
    }
  };

  const handleUseTemplate = (pickedFrameId, pickedLayoutId) => {
    setFrameId(pickedFrameId);
    if (pickedLayoutId) setLayoutId(pickedLayoutId);
    setActiveTab('studio');
    setActivePanelTab('frame');
    showToast('Desain frame diterapkan!');
  };

  return (
    <div className="min-h-screen pb-14">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        supabaseConfig={supabaseConfig}
        galleryCount={galleryItems.length}
        onOpenSupabase={() => setSupabaseModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        {activeTab === 'studio' && (
          <div className="space-y-4">
            {/* Playful Hero Micro-bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#2b2135] bg-[#ffe799] px-3 py-1 text-[11px] font-extrabold text-[#2b2135] shadow-[0_2px_0_#2b2135]">
                  <Sparkles className="h-3 w-3" /> {FRAMES.length} Frame Lucu · Download s/d 4K
                </span>
                <span className="hidden text-xs font-semibold text-[#6c5875] md:inline">
                  Cocok untuk Laptop & HP — jepret langsung atau unggah foto!
                </span>
              </div>

              {/* Mobile View Switch */}
              <div className="flex w-full rounded-full border-2 border-[#2b2135] bg-white p-1 shadow-[0_3px_0_#2b2135] lg:hidden">
                <button
                  type="button"
                  onClick={() => setStudioMode('camera')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-extrabold transition ${
                    studioMode === 'camera' ? 'bg-[#ff5d9e] text-white' : 'text-[#5e4d66]'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" /> Kamera
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudioMode('preview');
                    setActivePanelTab((t) => (t === 'frame' ? 'save' : t));
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-extrabold transition ${
                    studioMode === 'preview' ? 'bg-[#ff5d9e] text-white' : 'text-[#5e4d66]'
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" /> Hasil & Hias ({filledCount}/{layout.count})
                </button>
              </div>
            </div>

            {/* Studio Responsive Grid */}
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(260px,0.72fr)_minmax(320px,0.9fr)]">
              {/* Left: Camera Stage */}
              <div className={`${studioMode === 'camera' ? 'block' : 'hidden'} lg:block`}>
                <CameraStage
                  layout={layout}
                  frame={frame}
                  customColors={customColors}
                  bgMode={bgMode}
                  onChangeBgMode={setBgMode}
                  photos={photos}
                  activeSlotIndex={activeSlotIndex}
                  filterId={filterId}
                  onSelectSlot={setActiveSlotIndex}
                  onCapturePhoto={handleCapturePhoto}
                  onUploadFiles={handleUploadFiles}
                  onRemovePhoto={handleRemovePhoto}
                  onClearAll={handleClearAllPhotos}
                  onGoToDecorate={() => {
                    setStudioMode('preview');
                    setActivePanelTab('save');
                  }}
                />
              </div>

              {/* Center: Live Photobooth Strip Preview */}
              <div
                className={`${
                  studioMode === 'preview' ? 'flex' : 'hidden'
                } lg:flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#ff5d9e]/45 bg-white/55 p-4 backdrop-blur-sm lg:sticky lg:top-24`}
              >
                <div className="mb-3 flex w-full items-center justify-between px-1">
                  <span className="font-display text-sm font-bold text-[#2b2135]">
                    Preview Hasil
                  </span>
                  <span className="rounded-full bg-[#ffe8f1] px-2.5 py-0.5 text-[10.5px] font-bold text-[#e63f83]">
                    {layout.name}
                  </span>
                </div>
                <FramePreview
                  layoutId={layoutId}
                  frameId={frameId}
                  filterId={filterId}
                  photos={photos.slice(0, layout.count)}
                  stickers={stickers}
                  caption={caption}
                  dateText={dateText}
                  showDate={showDate}
                  showWatermark={showWatermark}
                  customColors={customColors}
                  bgMode={bgMode}
                  selectedStickerId={selectedStickerId}
                  onSelectSticker={setSelectedStickerId}
                  onUpdateSticker={handleUpdateSticker}
                  onDuplicateSticker={handleDuplicateSticker}
                  onDeleteSticker={handleDeleteSticker}
                  compact
                />
              </div>

              {/* Right: Customization Control Panel */}
              <div className="lg:sticky lg:top-24">
                <ControlPanel
                  activePanelTab={activePanelTab}
                  onChangePanelTab={setActivePanelTab}
                  layoutId={layoutId}
                  onChangeLayout={handleChangeLayout}
                  frameId={frameId}
                  onChangeFrame={setFrameId}
                  filterId={filterId}
                  onChangeFilter={setFilterId}
                  customColors={customColors}
                  onChangeCustomColors={setCustomColors}
                  bgMode={bgMode}
                  onChangeBgMode={setBgMode}
                  stickerCount={stickers.length}
                  onAddSticker={handleAddSticker}
                  onClearStickers={() => {
                    setStickers([]);
                    setSelectedStickerId(null);
                  }}
                  caption={caption}
                  onChangeCaption={setCaption}
                  dateText={dateText}
                  onChangeDateText={setDateText}
                  showDate={showDate}
                  onToggleShowDate={setShowDate}
                  showWatermark={showWatermark}
                  onToggleShowWatermark={setShowWatermark}
                  resolutionId={resolutionId}
                  onChangeResolution={setResolutionId}
                  exportFormat={exportFormat}
                  onChangeExportFormat={setExportFormat}
                  filledCount={filledCount}
                  isExporting={isExporting}
                  isUploading={isUploading}
                  supabaseConnected={Boolean(supabaseConfig)}
                  onDownload={handleDownload}
                  onShare={handleShare}
                  onSaveToCloud={handleSaveToCloud}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <TemplateShowcase onUseTemplate={handleUseTemplate} />
        )}

        {activeTab === 'gallery' && (
          <GalleryView
            items={galleryItems}
            mode={galleryMode}
            loading={galleryLoading}
            error={galleryError}
            onRefresh={loadGallery}
            onLike={handleLikePhoto}
            onDelete={handleDeletePhoto}
            onOpenSupabase={() => setSupabaseModalOpen(true)}
            onGoStudio={() => setActiveTab('studio')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-10 px-4 text-center text-xs font-semibold text-[#8a7294]">
        Dibuat dengan ♡ untuk kenangan manis — <span className="font-display font-bold text-[#e63f83]">DonadBooth</span> · Siap terhubung ke GitHub & Supabase
      </footer>

      {/* Supabase Connect Modal */}
      <SupabaseModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
        onConfigChange={handleSupabaseConfigChange}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4">
          <div
            className={`animate-pop-in flex items-center gap-2 rounded-full border-2 border-[#2b2135] px-4 py-2.5 text-xs font-extrabold shadow-[0_4px_0_#2b2135] sm:text-sm ${
              toast.tone === 'error'
                ? 'bg-[#ffccd5] text-[#8d1131]'
                : toast.tone === 'info'
                  ? 'bg-[#e6dcff] text-[#341f6b]'
                  : 'bg-[#c9f7e2] text-[#155e42]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
