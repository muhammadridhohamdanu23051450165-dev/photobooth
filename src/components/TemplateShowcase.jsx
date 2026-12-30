import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { FRAME_CATEGORIES, FRAMES } from '../data/frames';
import { LAYOUTS } from '../data/layouts';
import { renderPhotoboothCanvas } from '../utils/renderPhotobooth';

function FrameMiniCard({ frame, layoutId, onSelect }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!canvasRef.current || !active) return;
      await renderPhotoboothCanvas(canvasRef.current, {
        layoutId,
        frameId: frame.id,
        filterId: 'original',
        photos: [],
        stickers: [],
        caption: '',
        dateText: '30.12.2026',
        showDate: true,
        showWatermark: true,
        scale: 0.45,
        drawPlaceholders: true,
      });
    };
    render();
    return () => {
      active = false;
    };
  }, [frame.id, layoutId]);

  return (
    <button
      type="button"
      onClick={() => onSelect(frame.id, layoutId)}
      className="cute-card group flex flex-col overflow-hidden rounded-[26px] bg-white p-3 text-left transition-all hover:-translate-y-1.5 hover:shadow-[0_10px_0_#2b2135]"
    >
      <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#fff7fa] p-2">
        <canvas
          ref={canvasRef}
          className="h-full w-auto max-w-full rounded-lg shadow-md transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <div>
          <div className="font-display flex items-center gap-1 text-sm font-bold text-[#2b2135]">
            <span>{frame.emoji}</span> {frame.name}
          </div>
          <div className="text-[11px] font-semibold text-[#8a7294]">{frame.badge} · {frame.category}</div>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#2b2135] bg-[#ffe799] text-[#2b2135] transition-transform group-hover:translate-x-0.5 group-hover:bg-[#ff5d9e] group-hover:text-white">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </button>
  );
}

export default function TemplateShowcase({ onUseTemplate }) {
  const [cat, setCat] = useState('all');
  const [previewLayout, setPreviewLayout] = useState('grid-2x2');

  const list = cat === 'all' ? FRAMES : FRAMES.filter((f) => f.category === cat);

  return (
    <div className="space-y-5">
      <div className="cute-card flex flex-col justify-between gap-4 rounded-[28px] bg-gradient-to-r from-[#ffeaf3] via-[#f4edff] to-[#e6f9ff] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#2b2135] bg-[#ffe799] px-2.5 py-0.5 text-[11px] font-extrabold text-[#2b2135]">
            <Sparkles className="h-3 w-3" /> {FRAMES.length} Desain Frame Lucu & Aesthetic
          </div>
          <h1 className="font-display mt-2 text-2xl font-bold text-[#2b2135] sm:text-3xl">
            Pilih Desain Favoritmu!
          </h1>
          <p className="mt-1 text-xs font-medium text-[#6c5875] sm:text-sm">
            Semua frame digambar dengan vektor HD sehingga tetap tajam sampai resolusi cetak 4K.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LAYOUTS.slice(0, 4).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setPreviewLayout(l.id)}
              className={`cute-pill rounded-full px-3 py-1.5 text-xs font-bold ${
                previewLayout === l.id
                  ? 'bg-[#2b2135] text-white'
                  : 'bg-white text-[#4b3c52] hover:bg-[#fff0f6]'
              }`}
            >
              {l.emoji} {l.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 cute-scroll">
        {FRAME_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`cute-pill shrink-0 rounded-full px-4 py-1.5 text-xs font-bold ${
              cat === c.id ? 'bg-[#ff5d9e] text-white' : 'bg-white text-[#4b3c52]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((frame) => (
          <FrameMiniCard
            key={frame.id}
            frame={frame}
            layoutId={previewLayout}
            onSelect={onUseTemplate}
          />
        ))}
      </div>
    </div>
  );
}
