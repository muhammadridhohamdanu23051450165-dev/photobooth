import { useState } from 'react';
import {
  Check,
  CloudUpload,
  Download,
  LayoutGrid,
  Loader2,
  Palette,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Trash2,
} from 'lucide-react';
import { FILTER_CATEGORIES, FILTERS } from '../data/filters';
import { CUSTOM_SWATCHES, FRAME_CATEGORIES, FRAMES } from '../data/frames';
import { getExportDimensions, LAYOUTS, RESOLUTIONS } from '../data/layouts';
import { STICKER_CATEGORIES } from '../data/stickers';
import { getFrameDecor } from '../utils/renderPhotobooth';

const TABS = [
  { id: 'frame', label: 'Frame', icon: Palette },
  { id: 'layout', label: 'Layout', icon: LayoutGrid },
  { id: 'filter', label: 'Filter', icon: SlidersHorizontal },
  { id: 'sticker', label: 'Stiker', icon: Sticker },
  { id: 'save', label: 'Simpan', icon: Download },
];

export default function ControlPanel({
  activePanelTab,
  onChangePanelTab,
  layoutId,
  onChangeLayout,
  frameId,
  onChangeFrame,
  filterId,
  onChangeFilter,
  customColors,
  onChangeCustomColors,
  bgMode,
  onChangeBgMode,
  stickerCount,
  onAddSticker,
  onClearStickers,
  caption,
  onChangeCaption,
  dateText,
  onChangeDateText,
  showDate,
  onToggleShowDate,
  showWatermark,
  onToggleShowWatermark,
  resolutionId,
  onChangeResolution,
  exportFormat,
  onChangeExportFormat,
  filledCount,
  isExporting,
  isUploading,
  supabaseConnected,
  onDownload,
  onShare,
  onSaveToCloud,
}) {
  const [frameCategory, setFrameCategory] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [stickerCat, setStickerCat] = useState('cute');

  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const exportDims = getExportDimensions(layout, resolutionId);
  const filteredFrames =
    frameCategory === 'all' ? FRAMES : FRAMES.filter((f) => f.category === frameCategory);
  const filteredFilters =
    filterCategory === 'all' ? FILTERS : FILTERS.filter((f) => f.category === filterCategory);
  const activeStickerCategory =
    STICKER_CATEGORIES.find((c) => c.id === stickerCat) || STICKER_CATEGORIES[0];

  return (
    <div className="cute-card flex flex-col overflow-hidden rounded-[28px] bg-white">
      {/* Tabs */}
      <div className="grid grid-cols-5 border-b-2 border-[#2b2135]/10 bg-[#fff7fa] p-1.5 gap-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activePanelTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangePanelTab(t.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10.5px] font-extrabold transition-all sm:flex-row sm:gap-1.5 sm:text-xs ${
                active
                  ? 'border-2 border-[#2b2135] bg-[#ff5d9e] text-white shadow-[0_2.5px_0_#2b2135]'
                  : 'border-2 border-transparent text-[#5e4d66] hover:bg-[#ffe8f1]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="cute-scroll max-h-[540px] overflow-y-auto p-4">
        {/* FRAME TAB */}
        {activePanelTab === 'frame' && (
          <div className="space-y-3.5">
            {/* Background Replacement Mode Switch */}
            <div className="rounded-2xl border-2 border-[#2b2135]/12 bg-[#fff8fb] p-2.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#2b2135]">
                  Background Di Belakang Wajah
                </span>
                <span className="text-[10px] font-bold text-[#e63f83]">AI Otomatis</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'frame', label: '🎨 Tema Frame' },
                  { id: 'blur', label: '🫧 Blur Bokeh' },
                  { id: 'original', label: '📷 Asli' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeBgMode(opt.id)}
                    className={`rounded-xl border-2 px-2 py-1.5 text-[11px] font-extrabold transition ${
                      bgMode === opt.id
                        ? 'border-[#2b2135] bg-[#ff5d9e] text-white shadow-[0_2px_0_#2b2135]'
                        : 'border-[#2b2135]/12 bg-white text-[#5e4d66] hover:border-[#ff5d9e]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 cute-scroll">
              {FRAME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFrameCategory(cat.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                    frameCategory === cat.id
                      ? 'border-2 border-[#2b2135] bg-[#ffe799] text-[#2b2135]'
                      : 'border-2 border-[#2b2135]/15 bg-white text-[#6c5875] hover:bg-[#fff3f8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {filteredFrames.map((f) => {
                const active = f.id === frameId;
                const decor = getFrameDecor(f.id);
                const previewEmojis = (decor.emojis || [f.emoji]).slice(0, 3);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFrame(f.id)}
                    className={`group relative flex flex-col items-start gap-2 rounded-2xl border-2 p-2.5 text-left transition-all ${
                      active
                        ? 'border-[#2b2135] bg-[#fff0f6] shadow-[0_3.5px_0_#2b2135] -translate-y-0.5'
                        : 'border-[#2b2135]/15 bg-white hover:border-[#ff5d9e]'
                    }`}
                  >
                    <div
                      className="relative flex h-12 w-full items-center justify-between overflow-hidden rounded-xl border border-[#2b2135]/15 px-2.5"
                      style={{
                        background: `linear-gradient(135deg, ${f.swatch[0]} 55%, ${f.swatch[1]} 100%)`,
                      }}
                    >
                      <div className="flex items-center gap-0.5">
                        <span className="text-xl drop-shadow-sm">{f.emoji}</span>
                        <span className="text-xs opacity-90 drop-shadow-sm -rotate-6">
                          {previewEmojis[1] !== f.emoji ? previewEmojis[1] : previewEmojis[2]}
                        </span>
                        <span className="text-[11px] opacity-85 drop-shadow-sm rotate-12">
                          {previewEmojis[2] !== f.emoji ? previewEmojis[2] : previewEmojis[0]}
                        </span>
                      </div>
                      {active ? (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2b2135] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#2b2135] shadow-xs">
                          {decor.tag?.text || f.badge}
                        </span>
                      )}
                    </div>
                    <div className="w-full">
                      <div className="truncate text-xs font-extrabold text-[#2b2135]">{f.name}</div>
                      <div className="text-[10px] font-bold text-[#8a7294]">{f.badge}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Color Swatches when custom-solid is active */}
            {frameId === 'custom-solid' && (
              <div className="space-y-2.5 rounded-2xl border-2 border-[#2b2135]/15 bg-[#fff9fc] p-3">
                <div className="text-xs font-extrabold text-[#2b2135]">Pilih Warna Frame Custom</div>
                <div className="grid grid-cols-4 gap-2">
                  {CUSTOM_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => onChangeCustomColors({ bg: sw.bg, accent: sw.accent, text: sw.text })}
                      className="flex items-center gap-1.5 rounded-xl border-2 border-[#2b2135]/20 bg-white px-2 py-1.5 text-[11px] font-bold hover:border-[#2b2135]"
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-[#2b2135]/30"
                        style={{ backgroundColor: sw.bg }}
                      />
                      {sw.name}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-bold text-[#5e4d66]">
                  <label className="flex flex-col gap-1">
                    Background
                    <input
                      type="color"
                      value={customColors.bg}
                      onChange={(e) => onChangeCustomColors({ ...customColors, bg: e.target.value })}
                      className="h-8 w-full cursor-pointer rounded-lg border border-[#2b2135]/20 bg-white"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    Aksen
                    <input
                      type="color"
                      value={customColors.accent}
                      onChange={(e) => onChangeCustomColors({ ...customColors, accent: e.target.value })}
                      className="h-8 w-full cursor-pointer rounded-lg border border-[#2b2135]/20 bg-white"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    Teks
                    <input
                      type="color"
                      value={customColors.text}
                      onChange={(e) => onChangeCustomColors({ ...customColors, text: e.target.value })}
                      className="h-8 w-full cursor-pointer rounded-lg border border-[#2b2135]/20 bg-white"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT TAB */}
        {activePanelTab === 'layout' && (
          <div className="grid grid-cols-2 gap-2.5">
            {LAYOUTS.map((l) => {
              const active = l.id === layoutId;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onChangeLayout(l.id)}
                  className={`flex flex-col items-start gap-1.5 rounded-2xl border-2 p-3 text-left transition-all ${
                    active
                      ? 'border-[#2b2135] bg-[#fff0f6] shadow-[0_3.5px_0_#2b2135] -translate-y-0.5'
                      : 'border-[#2b2135]/15 bg-white hover:border-[#ff5d9e]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-xl">{l.emoji}</span>
                    <span className="rounded-full bg-[#ffe799] px-2 py-0.5 text-[10px] font-extrabold text-[#2b2135]">
                      {l.count} Foto
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-[#2b2135]">{l.name}</div>
                  <p className="text-[11px] font-medium leading-snug text-[#7a6480]">{l.description}</p>
                  <div className="text-[10px] font-bold text-[#ff5d9e]">Rasio {l.aspectLabel}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* FILTER TAB */}
        {activePanelTab === 'filter' && (
          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1 cute-scroll">
              {FILTER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCategory(cat.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                    filterCategory === cat.id
                      ? 'border-2 border-[#2b2135] bg-[#ffe799] text-[#2b2135]'
                      : 'border-2 border-[#2b2135]/15 bg-white text-[#6c5875] hover:bg-[#fff3f8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {filteredFilters.map((f) => {
                const active = f.id === filterId;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeFilter(f.id)}
                    title={f.desc || f.name}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 transition-all ${
                      active
                        ? 'border-[#2b2135] bg-[#fff0f6] shadow-[0_3.5px_0_#2b2135]'
                        : 'border-[#2b2135]/15 bg-white hover:border-[#ff5d9e]'
                    }`}
                  >
                    {f.badge && (
                      <span className="absolute right-1.5 top-1.5 z-10 rounded-full border border-[#2b2135]/20 bg-[#ffe0eb] px-1.5 py-0.5 text-[9px] font-extrabold text-[#b01c52]">
                        {f.badge}
                      </span>
                    )}
                    <div className="relative h-12 w-full overflow-hidden rounded-xl border border-[#2b2135]/15 bg-gradient-to-br from-[#ffd6e8] via-[#ffe8d6] to-[#ffc2d9]">
                      <div
                        className="flex h-full w-full items-center justify-center text-2xl"
                        style={{ filter: f.css }}
                      >
                        {f.emoji}
                      </div>
                      {f.overlay && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            backgroundColor: f.overlay.color,
                            mixBlendMode: f.overlay.mode,
                          }}
                        />
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-[#2b2135]">{f.name}</span>
                    {f.desc && (
                      <span className="line-clamp-2 text-center text-[9.5px] font-medium leading-tight text-[#7a6480]">
                        {f.desc}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STICKER TAB */}
        {activePanelTab === 'sticker' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1 cute-scroll">
                {STICKER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setStickerCat(cat.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                      stickerCat === cat.id
                        ? 'border-2 border-[#2b2135] bg-[#c9b6ff] text-[#2b2135]'
                        : 'border-2 border-[#2b2135]/15 bg-white text-[#6c5875]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              {stickerCount > 0 && (
                <button
                  type="button"
                  onClick={onClearStickers}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ffe4ec] px-2.5 py-1 text-[11px] font-bold text-[#c92a4f]"
                >
                  <Trash2 className="h-3 w-3" /> Hapus ({stickerCount})
                </button>
              )}
            </div>

            {activeStickerCategory.id === 'badges' ? (
              <div className="grid grid-cols-2 gap-2">
                {activeStickerCategory.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAddSticker(item)}
                    className="flex items-center justify-center rounded-2xl border-2 border-[#2b2135]/15 bg-[#fffafd] p-3 transition hover:scale-[1.03] hover:border-[#ff5d9e]"
                  >
                    <span
                      style={{ backgroundColor: item.bg, color: item.fg, borderColor: item.border }}
                      className="font-display rounded-full border-2 px-3 py-1 text-xs font-extrabold"
                    >
                      {item.value}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {activeStickerCategory.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAddSticker(item)}
                    className="flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-[#2b2135]/15 bg-[#fffafd] py-2.5 transition hover:scale-105 hover:border-[#ff5d9e] hover:bg-[#fff0f6]"
                  >
                    <span className="text-2xl">{item.value}</span>
                    <span className="text-[10px] font-bold text-[#7a6480]">{item.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-[#f7f2ff] px-3.5 py-2.5 text-[11px] font-semibold text-[#5b4578]">
              💡 Ketuk stiker untuk menempelkan ke frame, lalu <strong>geser langsung</strong> di preview untuk mengatur posisi, ukuran, atau rotasi.
            </div>
          </div>
        )}

        {/* SAVE / TEXT / RESOLUTION TAB */}
        {activePanelTab === 'save' && (
          <div className="space-y-4">
            {/* Caption & Date */}
            <div className="space-y-2.5 rounded-2xl border-2 border-[#2b2135]/10 bg-[#fff9fc] p-3.5">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#4b3c52]">
                  Teks / Judul Frame
                </label>
                <input
                  type="text"
                  maxLength={38}
                  value={caption}
                  onChange={(e) => onChangeCaption(e.target.value)}
                  placeholder="Contoh: bestie day ♡"
                  className="w-full rounded-xl border-2 border-[#2b2135]/25 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-[#ff5d9e]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#2b2135]/15 bg-white px-2.5 py-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={showDate}
                    onChange={(e) => onToggleShowDate(e.target.checked)}
                    className="h-4 w-4 accent-[#ff5d9e]"
                  />
                  Tampilkan Tanggal
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#2b2135]/15 bg-white px-2.5 py-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={showWatermark}
                    onChange={(e) => onToggleShowWatermark(e.target.checked)}
                    className="h-4 w-4 accent-[#ff5d9e]"
                  />
                  Stempel DonadBooth
                </label>
              </div>

              {showDate && (
                <input
                  type="text"
                  maxLength={20}
                  value={dateText}
                  onChange={(e) => onChangeDateText(e.target.value)}
                  placeholder="DD.MM.YYYY"
                  className="w-full rounded-xl border-2 border-[#2b2135]/20 bg-white px-3 py-1.5 font-mono text-xs font-bold outline-none focus:border-[#ff5d9e]"
                />
              )}
            </div>

            {/* Resolution Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#2b2135]">Pilih Resolusi Download</span>
                <span className="rounded-full bg-[#e6dcff] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#48208a]">
                  {exportDims.width} × {exportDims.height} px
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {RESOLUTIONS.map((r) => {
                  const active = r.id === resolutionId;
                  const dims = getExportDimensions(layout, r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onChangeResolution(r.id)}
                      className={`rounded-2xl border-2 p-2.5 text-left transition-all ${
                        active
                          ? 'border-[#2b2135] bg-[#fff0f6] shadow-[0_3px_0_#2b2135]'
                          : 'border-[#2b2135]/15 bg-white hover:border-[#ff5d9e]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-[#2b2135]">{r.label}</span>
                        <span className="rounded-full bg-[#ffe799] px-1.5 py-0.5 text-[9px] font-extrabold text-[#2b2135]">
                          {r.badge}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] font-bold text-[#ff5d9e]">
                        {dims.width} × {dims.height}px
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-[#7a6480]">{r.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format Switch */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'image/png', label: 'PNG (Ultra Tajam)', sub: 'Tanpa kompresi' },
                { id: 'image/jpeg', label: 'JPG (Hemat Ukuran)', sub: 'Cepat di-share' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChangeExportFormat(fmt.id)}
                  className={`rounded-2xl border-2 px-3 py-2 text-left transition ${
                    exportFormat === fmt.id
                      ? 'border-[#2b2135] bg-[#d4f7e8] text-[#174f3b]'
                      : 'border-[#2b2135]/15 bg-white text-[#5e4d66]'
                  }`}
                >
                  <div className="text-xs font-extrabold">{fmt.label}</div>
                  <div className="text-[10px] font-medium opacity-80">{fmt.sub}</div>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={onDownload}
                disabled={filledCount === 0 || isExporting}
                className="cute-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#ff5d9e] px-4 py-3.5 text-sm font-extrabold text-white"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses {exportDims.label}...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" /> Download Foto ({exportDims.label})
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onSaveToCloud}
                  disabled={filledCount === 0 || isUploading}
                  className="cute-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[#a8efd1] px-3 py-2.5 text-xs font-extrabold text-[#155e42]"
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CloudUpload className="h-4 w-4" />
                  )}
                  {supabaseConnected ? 'Simpan Supabase' : 'Simpan Galeri'}
                </button>

                <button
                  type="button"
                  onClick={onShare}
                  disabled={filledCount === 0 || isExporting}
                  className="cute-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[#e6dcff] px-3 py-2.5 text-xs font-extrabold text-[#341f6b]"
                >
                  <Share2 className="h-4 w-4" /> Bagikan
                </button>
              </div>

              {filledCount === 0 && (
                <p className="text-center text-[11px] font-semibold text-[#c92a4f]">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                  Ambil atau unggah minimal 1 foto dulu ya!
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
