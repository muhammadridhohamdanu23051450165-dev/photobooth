import { useState } from 'react';
import { Check, Cloud, Copy, Database, ExternalLink, Loader2, Trash2, X } from 'lucide-react';
import {
  clearSupabaseConfig,
  getSupabaseConfig,
  saveSupabaseConfig,
  SUPABASE_SQL_SNIPPET,
  testSupabaseConnection,
} from '../lib/supabase';

export default function SupabaseModal({ isOpen, onClose, onConfigChange }) {
  const current = getSupabaseConfig();
  const [url, setUrl] = useState(current?.url || '');
  const [anonKey, setAnonKey] = useState(current?.anonKey || '');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null);
  const [copiedSql, setCopiedSql] = useState(false);

  if (!isOpen) return null;

  const handleSaveAndTest = async (e) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setStatus({ ok: false, message: 'Mohon isi Project URL dan Anon Public Key terlebih dahulu.' });
      return;
    }
    setTesting(true);
    setStatus(null);
    const result = await testSupabaseConnection(url, anonKey);
    setTesting(false);
    setStatus(result);
    if (result.ok) {
      saveSupabaseConfig(url, anonKey);
      onConfigChange?.();
    }
  };

  const handleDisconnect = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setStatus({ ok: true, message: 'Koneksi Supabase browser dihapus. Aplikasi kembali ke Mode Lokal.' });
    onConfigChange?.();
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_SNIPPET);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // fallback ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2135]/55 p-3 backdrop-blur-sm sm:p-6">
      <div className="cute-card animate-pop-in relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[28px] bg-[#fffafd]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2b2135]/10 bg-gradient-to-r from-[#ffe6f1] via-[#f2eaff] to-[#e0f8ee] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#2b2135] bg-[#a8efd1] shadow-[0_2.5px_0_#2b2135]">
              <Cloud className="h-5 w-5 text-[#175e42]" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#2b2135]">Koneksi Supabase</h2>
              <p className="text-xs font-medium text-[#6c5875]">
                Simpan & bagikan hasil photobooth langsung ke cloud Anda
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cute-pill flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2b2135] hover:bg-[#ffe8f1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="cute-scroll overflow-y-auto p-5 space-y-5">
          {current && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#2c9c74] bg-[#dcfce9] px-4 py-3 text-xs font-semibold text-[#155e42]">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>
                  Terhubung ({current.source === 'env' ? 'dari file .env' : 'tersimpan di browser'})
                </span>
              </div>
              {current.source === 'browser' && (
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#c0392b] hover:bg-[#fee2e2]"
                >
                  <Trash2 className="h-3 w-3" /> Putuskan
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSaveAndTest} className="space-y-3.5">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#4b3c52]">
                Project URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xxxxx.supabase.co"
                className="w-full rounded-2xl border-2 border-[#2b2135] bg-white px-3.5 py-2.5 text-sm font-medium outline-none transition focus:border-[#ff5d9e] focus:ring-4 focus:ring-[#ff5d9e]/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#4b3c52]">
                Anon Public Key
              </label>
              <textarea
                rows={2}
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full resize-none rounded-2xl border-2 border-[#2b2135] bg-white px-3.5 py-2.5 font-mono text-xs outline-none transition focus:border-[#ff5d9e] focus:ring-4 focus:ring-[#ff5d9e]/20"
              />
            </div>

            {status && (
              <div
                className={`rounded-2xl border-2 px-3.5 py-2.5 text-xs font-bold ${
                  status.ok
                    ? 'border-[#2c9c74] bg-[#dcfce9] text-[#155e42]'
                    : 'border-[#e6395a] bg-[#ffe4ea] text-[#941530]'
                }`}
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              disabled={testing}
              className="cute-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-[#ff5d9e] px-4 py-3 text-sm font-bold text-white"
            >
              {testing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Mengecek Koneksi...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4" /> Simpan & Tes Koneksi
                </>
              )}
            </button>
          </form>

          {/* Setup SQL guide */}
          <div className="rounded-2xl border-2 border-[#2b2135]/15 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#2b2135]">
                1. Setup Tabel & Bucket (1× saja di SQL Editor)
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="cute-pill flex items-center gap-1 rounded-full bg-[#ffe799] px-2.5 py-1 text-[11px] font-bold text-[#2b2135]"
              >
                {copiedSql ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedSql ? 'Disalin!' : 'Salin SQL'}
              </button>
            </div>
            <pre className="cute-scroll max-h-36 overflow-auto rounded-xl bg-[#241c2d] p-3 font-mono text-[10.5px] leading-relaxed text-[#f7e9ff]">
              {SUPABASE_SQL_SNIPPET}
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#6c5875]">
              <span>
                File lengkap tersedia di <code className="rounded bg-[#f6e8f1] px-1 py-0.5 font-mono text-[#a62655]">supabase/schema.sql</code>
              </span>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#e63f83] hover:underline"
              >
                Buka Supabase <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <p className="text-center text-[11px] font-medium text-[#7a6480]">
            Untuk deploy publik via GitHub Pages / Vercel, masukkan juga <code className="font-mono text-[#2b2135]">VITE_SUPABASE_URL</code> dan <code className="font-mono text-[#2b2135]">VITE_SUPABASE_ANON_KEY</code> ke file <code className="font-mono text-[#2b2135]">.env</code> atau Repository Secrets GitHub.
          </p>
        </div>
      </div>
    </div>
  );
}
