import { Camera, Cloud, CloudOff, Images, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, onChangeTab, supabaseConfig, galleryCount, onOpenSupabase }) {
  const navItems = [
    { id: 'studio', label: 'Studio', icon: Camera },
    { id: 'templates', label: 'Desain Frame', icon: Sparkles },
    { id: 'gallery', label: 'Galeri', icon: Images, badge: galleryCount || null },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border-2 border-[#2b2135] bg-white/90 px-3 py-2 shadow-[0_5px_0_#2b2135] backdrop-blur-md sm:px-5 sm:py-2.5">
        {/* Brand */}
        <button
          onClick={() => onChangeTab('studio')}
          className="flex items-center gap-2.5 text-left transition-transform hover:scale-[1.02] active:scale-95"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-[#2b2135] bg-gradient-to-br from-[#ff8cc0] to-[#ff5d9e] text-lg shadow-[0_2.5px_0_#2b2135] sm:h-10 sm:w-10">
            📸
          </span>
          <div className="leading-none">
            <div className="font-display flex items-center gap-1 text-lg font-bold tracking-tight text-[#2b2135] sm:text-xl">
              MochiBooth
              <span className="hidden rounded-full bg-[#ffe799] px-1.5 py-0.5 text-[10px] font-extrabold text-[#2b2135] sm:inline-block">
                HD
              </span>
            </div>
            <div className="hidden text-[11px] font-semibold text-[#7a6480] sm:block">
              Cute Photobooth Studio
            </div>
          </div>
        </button>

        {/* Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all sm:px-4 sm:py-2 sm:text-sm ${
                  active
                    ? 'border-2 border-[#2b2135] bg-[#ff5d9e] text-white shadow-[0_2.5px_0_#2b2135]'
                    : 'border-2 border-transparent text-[#4b3c52] hover:bg-[#ffe8f1]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${
                      active ? 'bg-white text-[#e63f83]' : 'bg-[#ff5d9e] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Supabase status pill */}
        <button
          onClick={onOpenSupabase}
          title="Pengaturan Koneksi Supabase"
          className={`cute-pill flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold sm:px-3.5 sm:py-2 ${
            supabaseConfig
              ? 'bg-[#c9f7e2] text-[#175e42]'
              : 'bg-[#fff2c2] text-[#6d4c05]'
          }`}
        >
          {supabaseConfig ? (
            <>
              <Cloud className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">Supabase Aktif</span>
            </>
          ) : (
            <>
              <CloudOff className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">Hubungkan Cloud</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
