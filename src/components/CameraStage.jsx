import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { FILTERS } from '../data/filters';
import { extractPersonMask, getVideoSegmenter, writeAlphaMaskToCanvas } from '../utils/segmenter';
import { drawSlotBackground } from '../utils/slotBackground';
import { playBeep, playShutter } from '../utils/sound';

export default function CameraStage({
  layout,
  frame,
  customColors,
  bgMode,
  onChangeBgMode,
  photos,
  activeSlotIndex,
  filterId,
  onSelectSlot,
  onCapturePhoto,
  onUploadFiles,
  onRemovePhoto,
  onClearAll,
  onGoToDecorate,
}) {
  const videoRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const cancelAutoRef = useRef(false);
  const segmenterRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const maskImgDataRef = useRef(null);
  const personCanvasRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [segmenterStatus, setSegmenterStatus] = useState('idle'); // idle | loading | ready | error
  const [facingMode, setFacingMode] = useState('user');
  const [mirror, setMirror] = useState(true);
  const [timerSec, setTimerSec] = useState(3);
  const [soundOn, setSoundOn] = useState(true);
  const [countdown, setCountdown] = useState(null);
  const [isAutoShooting, setIsAutoShooting] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);

  const filter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const filledCount = photos.filter(Boolean).length;
  const isComplete = filledCount >= layout.count;

  const cycleBgMode = () => {
    const next = bgMode === 'frame' ? 'blur' : bgMode === 'blur' ? 'original' : 'frame';
    onChangeBgMode(next);
  };

  // Load MediaPipe Video Segmenter once when background replacement is active
  useEffect(() => {
    if (!cameraReady || bgMode === 'original') return;
    if (segmenterRef.current) {
      setSegmenterStatus('ready');
      return;
    }
    let cancelled = false;
    setSegmenterStatus('loading');
    getVideoSegmenter()
      .then((seg) => {
        if (cancelled) return;
        segmenterRef.current = seg;
        setSegmenterStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setSegmenterStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [cameraReady, bgMode]);

  // Real-time background replacement render loop
  useEffect(() => {
    if (!cameraReady || bgMode === 'original' || segmenterStatus !== 'ready') return;
    let rafId = null;
    let lastVideoTime = -1;

    if (!maskCanvasRef.current) maskCanvasRef.current = document.createElement('canvas');
    if (!personCanvasRef.current) personCanvasRef.current = document.createElement('canvas');

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      const video = videoRef.current;
      const displayCanvas = bgCanvasRef.current;
      const segmenter = segmenterRef.current;
      if (!video || !displayCanvas || !segmenter || video.readyState < 2 || !video.videoWidth) return;

      if (video.currentTime === lastVideoTime) return;
      lastVideoTime = video.currentTime;

      const targetW = Math.min(720, video.videoWidth);
      const targetH = Math.round((targetW / video.videoWidth) * video.videoHeight);

      if (displayCanvas.width !== targetW || displayCanvas.height !== targetH) {
        displayCanvas.width = targetW;
        displayCanvas.height = targetH;
      }

      const personCanvas = personCanvasRef.current;
      if (personCanvas.width !== targetW || personCanvas.height !== targetH) {
        personCanvas.width = targetW;
        personCanvas.height = targetH;
      }

      let hasMask = false;
      try {
        const result = segmenter.segmentForVideo(video, performance.now());
        try {
          const extracted = extractPersonMask(result);
          if (extracted) {
            writeAlphaMaskToCanvas(
              maskCanvasRef.current,
              extracted.data,
              extracted.width,
              extracted.height,
              maskImgDataRef
            );
            hasMask = true;
          }
        } finally {
          result.close();
        }
      } catch {
        setSegmenterStatus('error');
        return;
      }

      if (!hasMask) return;

      const dCtx = displayCanvas.getContext('2d');
      const pCtx = personCanvas.getContext('2d');

      // 1. Draw background onto displayCanvas
      if (bgMode === 'blur') {
        dCtx.save();
        dCtx.filter = `${filter.css !== 'none' ? filter.css + ' ' : ''}blur(14px)`;
        if (mirror) {
          dCtx.translate(targetW, 0);
          dCtx.scale(-1, 1);
        }
        const pad = targetW * 0.04;
        dCtx.drawImage(video, -pad, -pad, targetW + pad * 2, targetH + pad * 2);
        dCtx.restore();
      } else {
        drawSlotBackground(dCtx, frame, 0, 0, targetW, targetH, customColors);
      }

      // 2. Draw filtered person onto personCanvas
      pCtx.clearRect(0, 0, targetW, targetH);
      pCtx.save();
      if (filter.css && filter.css !== 'none') pCtx.filter = filter.css;
      if (mirror) {
        pCtx.translate(targetW, 0);
        pCtx.scale(-1, 1);
      }
      pCtx.drawImage(video, 0, 0, targetW, targetH);
      pCtx.restore();

      if (filter.softSkin) {
        pCtx.save();
        pCtx.globalAlpha = filter.softSkin;
        pCtx.filter = `${filter.css !== 'none' ? filter.css + ' ' : ''}blur(2px) brightness(1.06)`;
        if (mirror) {
          pCtx.translate(targetW, 0);
          pCtx.scale(-1, 1);
        }
        pCtx.drawImage(video, 0, 0, targetW, targetH);
        pCtx.restore();
      }

      if (filter.overlay) {
        pCtx.save();
        pCtx.globalCompositeOperation = filter.overlay.mode || 'soft-light';
        pCtx.fillStyle = filter.overlay.color;
        pCtx.fillRect(0, 0, targetW, targetH);
        pCtx.restore();
      }

      // 3. Mask person using smoothed confidence alpha mask
      pCtx.save();
      pCtx.globalCompositeOperation = 'destination-in';
      pCtx.imageSmoothingEnabled = true;
      pCtx.filter = 'blur(1.5px)';
      if (mirror) {
        pCtx.translate(targetW, 0);
        pCtx.scale(-1, 1);
      }
      pCtx.drawImage(maskCanvasRef.current, 0, 0, targetW, targetH);
      pCtx.restore();

      // 4. Composite masked person over themed backdrop
      dCtx.drawImage(personCanvas, 0, 0);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [cameraReady, bgMode, segmenterStatus, frame, customColors, filter, mirror]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  const startCamera = async (mode = facingMode) => {
    stopCamera();
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Browser ini tidak mendukung akses kamera. Kamu tetap bisa unggah foto dari galeri!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1440 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (err) {
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Aktifkan izin kamera di browser atau gunakan tombol Unggah Foto.'
          : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain. Kamu bisa unggah foto dari galeri!'
      );
    }
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      cancelAutoRef.current = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const triggerSwitchCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    setMirror(next === 'user');
  };

  const grabFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.96);
  };

  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  const runCountdown = async (seconds) => {
    for (let s = seconds; s >= 1; s--) {
      if (cancelAutoRef.current) return false;
      setCountdown(s);
      if (soundOn) playBeep(s === 1);
      await wait(880);
    }
    setCountdown(null);
    return !cancelAutoRef.current;
  };

  const fireShutter = (slotIdx) => {
    const dataUrl = grabFrame();
    if (!dataUrl) return false;
    if (soundOn) playShutter();
    setFlashKey((k) => k + 1);
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 400);
    onCapturePhoto(slotIdx, dataUrl);
    return true;
  };

  const handleSingleShot = async () => {
    if (!cameraReady || isAutoShooting || countdown !== null) return;
    cancelAutoRef.current = false;
    if (timerSec > 0) {
      const ok = await runCountdown(timerSec);
      if (!ok) return;
    }
    fireShutter(activeSlotIndex);
  };

  const handleAutoBurst = async () => {
    if (!cameraReady || isAutoShooting || countdown !== null) return;
    cancelAutoRef.current = false;
    setIsAutoShooting(true);

    // Build queue of empty slots; if all full, retake all from slot 0
    let targets = [];
    for (let i = 0; i < layout.count; i++) {
      if (!photos[i]) targets.push(i);
    }
    if (targets.length === 0) {
      targets = Array.from({ length: layout.count }, (_, i) => i);
    }

    for (let step = 0; step < targets.length; step++) {
      if (cancelAutoRef.current) break;
      const idx = targets[step];
      onSelectSlot(idx);
      const sec = timerSec > 0 ? timerSec : 2;
      const ok = await runCountdown(sec);
      if (!ok) break;
      fireShutter(idx);
      if (step < targets.length - 1) {
        await wait(650);
      }
    }

    setCountdown(null);
    setIsAutoShooting(false);
  };

  const handleCancelBurst = () => {
    cancelAutoRef.current = true;
    setCountdown(null);
    setIsAutoShooting(false);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length > 0) {
      onUploadFiles(files, activeSlotIndex);
    }
    e.target.value = '';
  };

  return (
    <div className="cute-card overflow-hidden rounded-[28px] bg-white">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2b2135]/10 bg-gradient-to-r from-[#fff0f6] via-[#f7f0ff] to-[#ebf9f3] px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#ff5d9e]" />
          <span className="font-display text-sm font-bold text-[#2b2135]">
            Slot {activeSlotIndex + 1} / {layout.count}
          </span>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#6c5875]">
            {filledCount}/{layout.count} terisi
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Background Mode Toggle */}
          <button
            type="button"
            onClick={cycleBgMode}
            className={`cute-pill flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              bgMode === 'frame'
                ? 'bg-[#ffe0ef] text-[#b01c52]'
                : bgMode === 'blur'
                  ? 'bg-[#e6dcff] text-[#341f6b]'
                  : 'bg-white text-[#4b3c52]'
            }`}
            title="Ubah background foto (Sesuai Frame / Blur Bokeh / Asli)"
          >
            <Layers className="h-3.5 w-3.5" />
            {bgMode === 'frame' ? 'Bg Frame' : bgMode === 'blur' ? 'Bokeh' : 'Bg Asli'}
          </button>

          {/* Timer cycle */}
          <button
            type="button"
            onClick={() => setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 5 : t === 5 ? 10 : 0))}
            className="cute-pill flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#2b2135] hover:bg-[#fff6c9]"
            title="Ubah timer jepret"
          >
            <Timer className="h-3.5 w-3.5 text-[#e63f83]" />
            {timerSec === 0 ? 'Off' : `${timerSec}d`}
          </button>

          {/* Mirror */}
          <button
            type="button"
            onClick={() => setMirror((m) => !m)}
            className={`cute-pill flex h-7 w-7 items-center justify-center rounded-full ${
              mirror ? 'bg-[#ffe0ef] text-[#e63f83]' : 'bg-white text-[#4b3c52]'
            }`}
            title="Balik cermin (mirror)"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
          </button>

          {/* Sound */}
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`cute-pill flex h-7 w-7 items-center justify-center rounded-full ${
              soundOn ? 'bg-[#c9f7e2] text-[#175e42]' : 'bg-white text-[#7a6480]'
            }`}
            title={soundOn ? 'Suara aktif' : 'Suara senyap'}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Switch camera (mobile) */}
          <button
            type="button"
            onClick={triggerSwitchCamera}
            className="cute-pill flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#2b2135] hover:bg-[#e6dcff]"
            title="Ganti kamera depan/belakang"
          >
            <SwitchCamera className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

        {/* Live Video Stage */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#22192b] sm:aspect-[4/3]">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full object-cover transition-transform duration-200 ${
            mirror ? '-scale-x-100' : ''
          }`}
          style={{ filter: filter.css }}
        />

        {/* Soft-focus porcelain skin bloom matching canvas softSkin pass (when raw video visible) */}
        {filter.softSkin && cameraReady && (bgMode === 'original' || segmenterStatus !== 'ready') && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backdropFilter: 'blur(1.8px) brightness(1.06)',
              WebkitBackdropFilter: 'blur(1.8px) brightness(1.06)',
              opacity: filter.softSkin,
            }}
          />
        )}

        {/* Color tint overlay matching canvas filter (when raw video visible) */}
        {filter.overlay && cameraReady && (bgMode === 'original' || segmenterStatus !== 'ready') && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundColor: filter.overlay.color,
              mixBlendMode: filter.overlay.mode,
            }}
          />
        )}

        {/* Real-time AI Segmented Backdrop Canvas */}
        {cameraReady && bgMode !== 'original' && segmenterStatus === 'ready' && (
          <canvas
            ref={bgCanvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* AI Background Loading Indicator */}
        {cameraReady && bgMode !== 'original' && segmenterStatus === 'loading' && (
          <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/40 bg-[#2b2135]/65 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur-md">
            <Loader2 className="h-3 w-3 animate-spin" /> Memuat Bg Frame...
          </div>
        )}

        {/* Cute corner viewfinder guides */}
        <div className="pointer-events-none absolute inset-3 sm:inset-4">
          <div className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-[3px] border-t-[3px] border-white/80" />
          <div className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-[3px] border-t-[3px] border-white/80" />
          <div className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-[3px] border-l-[3px] border-white/80" />
          <div className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-[3px] border-r-[3px] border-white/80" />
        </div>

        {/* Active filter chip */}
        {cameraReady && (
          <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/40 bg-[#2b2135]/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {filter.emoji} {filter.name}
          </div>
        )}

        {/* Countdown overlay */}
        {countdown !== null && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#2b2135]/20 backdrop-blur-[1px]">
            <span
              key={countdown}
              className="animate-count font-display select-none text-[110px] font-bold text-white drop-shadow-[0_6px_0_#ff5d9e] sm:text-[140px]"
            >
              {countdown}
            </span>
          </div>
        )}

        {/* Shutter Flash */}
        {isFlashing && (
          <div key={flashKey} className="animate-flash pointer-events-none absolute inset-0 bg-white" />
        )}

        {/* Camera Fallback / Loading */}
        {!cameraReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#352345] via-[#2b1d38] to-[#22172b] p-6 text-center text-white">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-white/30 bg-white/10 text-3xl">
              {cameraError ? '🙈' : '📷'}
            </div>
            <div className="max-w-sm space-y-1">
              <p className="font-display text-base font-bold">
                {cameraError ? 'Kamera Belum Aktif' : 'Menyalakan kamera...'}
              </p>
              <p className="text-xs font-medium text-white/75">
                {cameraError || 'Izinkan akses kamera di browser kamu, atau unggah foto langsung dari galeri.'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="cute-pill flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#2b2135]"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Coba Lagi
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="cute-pill flex items-center gap-1.5 rounded-full bg-[#ff5d9e] px-4 py-2 text-xs font-bold text-white"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Unggah Foto
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Action Buttons */}
      <div className="space-y-3 bg-white p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {isAutoShooting ? (
            <button
              type="button"
              onClick={handleCancelBurst}
              className="cute-btn flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#ff4d6d] px-5 py-3 text-sm font-bold text-white"
            >
              Berhentikan Auto-Foto
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSingleShot}
                disabled={!cameraReady}
                className="cute-btn flex min-w-[140px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#ff5d9e] px-4 py-3 text-sm font-bold text-white"
              >
                <Camera className="h-4 w-4" />
                {photos[activeSlotIndex] ? `Foto Ulang #${activeSlotIndex + 1}` : `Jepret Slot #${activeSlotIndex + 1}`}
              </button>

              <button
                type="button"
                onClick={handleAutoBurst}
                disabled={!cameraReady}
                className="cute-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[#ffe799] px-4 py-3 text-sm font-bold text-[#2b2135]"
              >
                <Zap className="h-4 w-4" />
                Auto {layout.count - filledCount > 0 ? layout.count - filledCount : layout.count}×
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cute-btn flex items-center justify-center gap-1.5 rounded-2xl bg-[#e9e2ff] px-4 py-3 text-sm font-bold text-[#2b2135]"
            title="Unggah foto dari laptop atau HP"
          >
            <ImagePlus className="h-4 w-4" />
            <span className="hidden sm:inline">Unggah</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Captured Slots Strip */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#6c5875]">
            <span>Foto Slot ({filledCount}/{layout.count})</span>
            <div className="flex items-center gap-2">
              {filledCount > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#d9365f] hover:bg-[#ffe4ec]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
              {isComplete && onGoToDecorate && (
                <button
                  type="button"
                  onClick={onGoToDecorate}
                  className="inline-flex items-center gap-1 rounded-full bg-[#c9f7e2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#155e42] hover:bg-[#aef2d3]"
                >
                  <Sparkles className="h-3 w-3" /> Lanjut Hias & Download →
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 cute-scroll">
            {Array.from({ length: layout.count }, (_, idx) => {
              const photo = photos[idx];
              const isSelected = idx === activeSlotIndex;
              return (
                <div
                  key={idx}
                  onClick={() => onSelectSlot(idx)}
                  className={`group relative flex h-16 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 transition-all sm:h-[72px] sm:w-24 ${
                    isSelected
                      ? 'border-[#ff5d9e] ring-2 ring-[#ff5d9e]/35 scale-[1.03]'
                      : 'border-[#2b2135]/20 hover:border-[#ff5d9e]/60'
                  } ${photo ? 'bg-[#2b2135]' : 'bg-[#fff4f8]'}`}
                >
                  {photo ? (
                    <>
                      <img
                        src={photo}
                        alt={`Slot ${idx + 1}`}
                        className="h-full w-full object-cover"
                        style={{ filter: filter.css }}
                      />
                      {filter.overlay && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            backgroundColor: filter.overlay.color,
                            mixBlendMode: filter.overlay.mode,
                          }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePhoto(idx);
                        }}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2b2135]/80 text-white opacity-90 transition hover:bg-[#e6395a] sm:opacity-0 sm:group-hover:opacity-100"
                        title="Hapus foto ini"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <span className="font-display text-sm font-bold text-[#ff5d9e]/70">
                      #{idx + 1}
                    </span>
                  )}
                  <span className="absolute bottom-1 left-1 rounded-md bg-[#2b2135]/70 px-1 text-[9px] font-bold text-white">
                    {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
