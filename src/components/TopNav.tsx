import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { getUiText, type UiLanguage } from '../lib/i18n';

export type AppRoute = 'home' | 'watch' | 'admin';

interface TopNavProps {
  activeRoute: AppRoute;
  lang: UiLanguage;
  onNavigate: (route: AppRoute, episodeId?: string) => void;
  playerEpisodeId: string;
}

export function TopNav({
  activeRoute,
  lang,
  onNavigate,
  playerEpisodeId,
}: TopNavProps) {
  const t = getUiText(lang);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-40 border-b transition-all duration-300 backdrop-blur-xl ${
        scrolled
          ? 'bg-[#080808]/95 border-[#F5F5F0]/20 shadow-[0_12px_36px_rgba(0,0,0,0.72)]'
          : 'bg-[#0A0A0A]/82 border-[#F5F5F0]/12'
      }`}
    >
      {/* Top hairline Shaft crimson-gold accent bar */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-full bg-gradient-to-r from-[#D90429] via-[#E0A800]/75 to-transparent transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-55'
        }`}
      />

      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 sm:gap-8 px-4 sm:px-8 py-3 sm:py-3.5">
        {/* Zone 1: Chibi Shinobu Logo + Kinetic Brand Title */}
        <motion.a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          whileHover="hover"
          initial="rest"
          animate="rest"
          className="group inline-flex items-center gap-2.5 sm:gap-3 min-w-0 rounded-lg px-1.5 sm:px-2 py-1 -ml-1.5 sm:-ml-2 transition-colors hover:bg-[#F5F5F0]/[0.05]"
        >
          <motion.div
            variants={{
              rest: { rotate: 0, scale: 1 },
              hover: { rotate: -6, scale: 1.1 },
            }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-lg border border-[#E0A800]/45 bg-[#121212] p-0.5 flex items-center justify-center overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.5)] group-hover:border-[#E0A800] group-hover:shadow-[0_0_16px_rgba(224,168,0,0.4)] transition-all duration-300"
          >
            <img
              src="/assets/aistudio/oIAxEiSjSXIqMXBQdjDa3DsAAm2dBYYcAIiPW_cbb28e48.png"
              alt="Shinobu Oshino"
              className="w-full h-full object-contain select-none"
            />
          </motion.div>

          <span className="font-display text-sm sm:text-[1.35rem] font-semibold tracking-tight text-[#F5F5F0] truncate transition-colors">
            <span className="text-[#F5F5F0]/80 group-hover:text-[#F5F5F0] transition-colors">Something about </span>
            <span className="text-[#F5F5F0] group-hover:text-[#E0A800] transition-colors duration-300">
              Monogatari
            </span>
          </span>
        </motion.a>

        {/* Zone 2: Public Navigation with Kinetic Active Indicator */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2 text-sm font-medium">
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className={`relative px-3.5 py-2 rounded-md whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F5F0]/[0.06] ${
              activeRoute === 'home' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
            }`}
          >
            {t.nav.library}
            {activeRoute === 'home' && (
              <motion.span
                layoutId="topnav-active-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-[#D90429]"
              />
            )}
          </a>
          <a
            href="#watch-order"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
              setTimeout(() => {
                document.getElementById('watch-order-section')?.scrollIntoView({ behavior: 'smooth' });
              }, 120);
            }}
            className="relative px-3.5 py-2 rounded-md whitespace-nowrap shrink-0 text-[#F5F5F0]/65 hover:text-[#F5F5F0] hover:-translate-y-0.5 hover:bg-[#F5F5F0]/[0.06] transition-all duration-200"
          >
            {t.nav.watchOrder}
          </a>
          <a
            href={`/watch/${encodeURIComponent(playerEpisodeId)}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('watch', playerEpisodeId);
            }}
            className={`relative px-3.5 py-2 rounded-md whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F5F0]/[0.06] ${
              activeRoute === 'watch' ? 'text-[#F5F5F0] font-semibold' : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
            }`}
          >
            {t.nav.player}
            {activeRoute === 'watch' && (
              <motion.span
                layoutId="topnav-active-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-[#D90429]"
              />
            )}
          </a>
        </nav>

        {/* Zone 3: Admin Studio Button (no Continue button) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="/admin"
            data-testid="nav-admin-btn"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('admin');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-md border text-[11px] sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
              activeRoute === 'admin'
                ? 'border-[#E0A800] bg-[#E0A800]/15 text-[#E0A800] shadow-[0_4px_16px_rgba(224,168,0,0.22)]'
                : 'border-[#F5F5F0]/22 bg-[#121212]/90 text-[#F5F5F0]/85 hover:border-[#E0A800] hover:text-[#E0A800] hover:shadow-[0_4px_16px_rgba(224,168,0,0.18)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {t.nav.admin}
          </a>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around gap-2 px-4 py-1.5 border-t border-[#F5F5F0]/10 text-xs overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`whitespace-nowrap shrink-0 py-1 px-2.5 rounded-md transition-colors ${
            activeRoute === 'home' ? 'text-[#F5F5F0] font-semibold bg-[#F5F5F0]/10' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.library}
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate('home');
            setTimeout(() => {
              document.getElementById('watch-order-section')?.scrollIntoView({ behavior: 'smooth' });
            }, 120);
          }}
          className="whitespace-nowrap shrink-0 py-1 px-2.5 rounded-md text-[#F5F5F0]/65"
        >
          {t.nav.watchOrder}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('watch', playerEpisodeId)}
          className={`whitespace-nowrap shrink-0 py-1 px-2.5 rounded-md transition-colors ${
            activeRoute === 'watch' ? 'text-[#F5F5F0] font-semibold bg-[#F5F5F0]/10' : 'text-[#F5F5F0]/65'
          }`}
        >
          {t.nav.player}
        </button>
      </nav>
    </motion.header>
  );
}
