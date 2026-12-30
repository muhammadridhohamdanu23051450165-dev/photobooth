import { useEffect, useRef, useState } from 'react';
import { Copy, FlipHorizontal, Minus, Move, Plus, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { LAYOUTS } from '../data/layouts';
import { renderPhotoboothCanvas } from '../utils/renderPhotobooth';

export default function FramePreview({
  layoutId,
  frameId,
  filterId,
  photos,
  stickers,
  caption,
  dateText,
  showDate,
  showWatermark,
  customColors,
  bgMode = 'frame',
  selectedStickerId,
  onSelectSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
  compact = false,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });

  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const selectedSticker = stickers.find((s) => s.id === selectedStickerId) || null;

  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!canvasRef.current || !active) return;
      // Preview at crisp 1.0x or 1.25x logical resolution
      await renderPhotoboothCanvas(canvasRef.current, {
        layoutId,
        frameId,
        filterId,
        photos,
        stickers: [], // render stickers as interactive HTML overlay during editing!
        caption,
        dateText,
        showDate,
        showWatermark,
        customColors,
        bgMode,
        scale: 1,
        drawPlaceholders: true,
      });
    };
    render();
    return () => {
      active = false;
    };
  }, [layoutId, frameId, filterId, photos, caption, dateText, showDate, showWatermark, customColors, bgMode]);

  const startDrag = (e, sticker) => {
    e.stopPropagation();
    onSelectSticker(sticker.id);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragOffsetRef.current = {
      dx: (clientX - rect.left) / rect.width - sticker.x,
      dy: (clientY - rect.top) / rect.height - sticker.y,
    };
    setDraggingId(sticker.id);
  };

  useEffect(() => {
    if (!draggingId) return;

    const handleMove = (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const nx = Math.min(0.96, Math.max(0.04, (clientX - rect.left) / rect.width - dragOffsetRef.current.dx));
      const ny = Math.min(0.97, Math.max(0.03, (clientY - rect.top) / rect.height - dragOffsetRef.current.dy));
      onUpdateSticker(draggingId, { x: nx, y: ny });
    };

    const handleUp = () => setDraggingId(null);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [draggingId, onUpdateSticker]);

  // Size preview nicely to fit screen without dominating vertically
  const aspectRatio = layout.width / layout.height;
  const maxWidthClass =
    compact
      ? aspectRatio < 0.55
        ? 'max-w-[215px]'
        : aspectRatio < 0.8
          ? 'max-w-[290px]'
          : 'max-w-[360px]'
      : aspectRatio < 0.55
        ? 'max-w-[260px] sm:max-w-[290px]'
        : aspectRatio < 0.8
          ? 'max-w-[340px] sm:max-w-[390px]'
          : 'max-w-[440px]';

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Selected Sticker Floating Toolbar */}
      {selectedSticker && (
        <div className="animate-pop-in flex flex-wrap items-center justify-center gap-1.5 rounded-full border-2 border-[#2b2135] bg-white px-3 py-1.5 shadow-[0_3px_0_#2b2135]">
          <button
            type="button"
            onClick={() => onUpdateSticker(selectedSticker.id, { scale: Math.max(0.45, (selectedSticker.scale || 1) - 0.15) })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fff0f6] text-[#2b2135] hover:bg-[#ffd6e8]"
            title="Perkecil"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[34px] text-center text-[11px] font-bold text-[#6c5875]">
            {Math.round((selectedSticker.scale || 1) * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onUpdateSticker(selectedSticker.id, { scale: Math.min(2.4, (selectedSticker.scale || 1) + 0.15) })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fff0f6] text-[#2b2135] hover:bg-[#ffd6e8]"
            title="Perbesar"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <div className="mx-0.5 h-5 w-px bg-[#2b2135]/15" />
          <button
            type="button"
            onClick={() => onUpdateSticker(selectedSticker.id, { rotation: (selectedSticker.rotation || 0) - 15 })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1ecff] text-[#2b2135] hover:bg-[#dfd5ff]"
            title="Putar kiri"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdateSticker(selectedSticker.id, { rotation: (selectedSticker.rotation || 0) + 15 })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1ecff] text-[#2b2135] hover:bg-[#dfd5ff]"
            title="Putar kanan"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdateSticker(selectedSticker.id, { flipX: !selectedSticker.flipX })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6f8f0] text-[#2b2135] hover:bg-[#c9f7e2]"
            title="Balik stiker"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicateSticker(selectedSticker.id)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fff4cf] text-[#2b2135] hover:bg-[#ffe799]"
            title="Duplikat"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteSticker(selectedSticker.id)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ffe2e8] text-[#c92a4f] hover:bg-[#ffccd7]"
            title="Hapus"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Interactive Canvas Container */}
      <div
        ref={containerRef}
        onClick={() => onSelectSticker(null)}
        className={`relative w-full ${maxWidthClass} select-none overflow-hidden rounded-[22px] border-2 border-[#2b2135] bg-white shadow-[0_12px_0_rgba(43,33,53,0.12),0_22px_45px_-16px_rgba(255,93,158,0.35)]`}
        style={{ aspectRatio: `${layout.width} / ${layout.height}`, containerType: 'inline-size' }}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Interactive Sticker Overlay */}
        {stickers.map((sticker) => {
          const isSelected = sticker.id === selectedStickerId;
          const scale = sticker.scale || 1;
          // Match relative font size to logical canvas width
          const emojiSizePx = `clamp(22px, ${(86 / layout.width) * 100}cqw, 68px)`;
          return (
            <div
              key={sticker.id}
              onPointerDown={(e) => startDrag(e, sticker)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSticker(sticker.id);
              }}
              style={{
                left: `${sticker.x * 100}%`,
                top: `${sticker.y * 100}%`,
                transform: `translate(-50%, -50%) rotate(${sticker.rotation || 0}deg) scale(${sticker.flipX ? -scale : scale}, ${scale})`,
              }}
              className={`absolute touch-none cursor-grab active:cursor-grabbing ${
                isSelected ? 'z-20 rounded-xl ring-2 ring-[#ff5d9e] ring-offset-2 ring-offset-white/60' : 'z-10'
              }`}
            >
              {sticker.type === 'badge' ? (
                <div
                  style={{
                    backgroundColor: sticker.bg,
                    color: sticker.fg,
                    borderColor: sticker.border,
                    fontSize: 'clamp(9px, 3vw, 15px)',
                  }}
                  className="font-display whitespace-nowrap rounded-full border-2 px-2.5 py-1 font-extrabold leading-none shadow-[0_2px_0_rgba(43,33,53,0.25)]"
                >
                  {sticker.value}
                </div>
              ) : (
                <span
                  style={{ fontSize: emojiSizePx }}
                  className="block leading-none drop-shadow-[0_3px_4px_rgba(43,33,53,0.18)]"
                >
                  {sticker.value}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {stickers.length > 0 && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7a6480]">
          <Move className="h-3.5 w-3.5 text-[#ff5d9e]" />
          Geser stiker di atas foto untuk mengatur posisi
        </div>
      )}
    </div>
  );
}
