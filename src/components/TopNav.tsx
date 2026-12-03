import { getUiText, type UiLanguage } from '../lib/i18n';

export type AppRoute = 'home' | 'watch' | 'admin' | 'guide';

interface TopNavProps {
  activeRoute: AppRoute;
  lang: UiLanguage;
  onNavigate: (route: AppRoute, episodeId?: string) => void;
  resumeEpisodeId: string;
  hasResumeProgress: boolean;
}

export function TopNav({
  activeRoute,
  lang,
  onNavigate,
  resumeEpisodeId,
  hasResumeProgress,
}: TopNavProps) {
  const t = getUiText(lang);
  const ctaLabel = hasResumeProgress ? t.nav.continueWatching : t.nav.startWatching;

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5F5F0]/12 bg-[#0A0A0A]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 py-2.5 sm:py-4">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#F5F5F0] whitespace-nowrap shrink-0 hover:text-[#E0A800] transition-colors"
        >
          {t.brand}
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              activeRoute === 'home'
                ? 'text-[#F5F5F0] border-b border-[#D90429]'
                : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
            }`}
          >
            {t.nav.library}
          </a>
          <a
            href="#watch-order"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
              setTimeout(() => {
                document.getElementById('watch-order-section')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
            className="whitespace-nowrap shrink-0 text-[#F5F5F0]/65 hover:text-[#F5F5F0] transition-colors pb-0.5"
          >
            {t.nav.watchOrder}
          </a>
          <a
            href="/guide/r2-cors"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('guide');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              activeRoute === 'guide'
                ? 'text-[#F5F5F0] border-b border-[#E0A800]'
                : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
            }`}
          >
            {t.nav.r2Config}
          </a>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('admin');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
              activeRoute === 'admin'
                ? 'text-[#F5F5F0] border-b border-[#D90429]'
                : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
            }`}
          >
            {t.nav.admin}
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('watch', resumeEpisodeId)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#D90429] text-[#F5F5F0] hover:bg-[#b50322] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0A800]"
          >
            {ctaLabel}
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between gap-2 px-4 py-1.5 border-t border-[#F5F5F0]/10 text-xs overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`whitespace-nowrap shrink-0 py-1 px-2 ${
            activeRoute === 'home' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.library}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('watch', resumeEpisodeId)}
          className={`whitespace-nowrap shrink-0 py-1 px-2 ${
            activeRoute === 'watch' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.player}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className={`whitespace-nowrap shrink-0 py-1 px-2 ${
            activeRoute === 'guide' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.r2Config}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`whitespace-nowrap shrink-0 py-1 px-2 ${
            activeRoute === 'admin' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.admin}
        </button>
      </nav>
    </header>
  );
}
