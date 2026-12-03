import { useMemo, useState } from 'react';
import { Check, Play, Search, SlidersHorizontal } from 'lucide-react';
import {
  HEROINES,
  INSTALLMENTS,
  SAGAS,
  WATCH_ORDERS,
  type Episode,
  type HeroineName,
  type SagaId,
  type StoryArc,
  type WatchOrderId,
} from '../data/monogatari-catalog';
import { formatDuration, getOrderedArcs } from '../lib/watch-order';
import {
  ARC_TRANSLATIONS_EN,
  EPISODE_TRANSLATIONS_EN,
  getUiText,
  WATCH_ORDER_TRANSLATIONS_EN,
  type UiLanguage,
} from '../lib/i18n';
import type { WatchProgressRecord } from '../lib/store';
import type { R2ConfigStatus } from '../lib/r2';
import { WatchOrderSwitcher } from './WatchOrderSwitcher';

interface CatalogHomeProps {
  arcs: StoryArc[];
  watchOrder: WatchOrderId;
  lang: UiLanguage;
  onLangChange: (lang: UiLanguage) => void;
  onWatchOrderChange: (order: WatchOrderId) => void;
  progress: Record<string, WatchProgressRecord>;
  r2Status: R2ConfigStatus | null;
  onPlayEpisode: (episode: Episode, arc: StoryArc) => void;
  onOpenGuide: () => void;
}

export function CatalogHome({
  arcs,
  watchOrder,
  lang,
  onLangChange,
  onWatchOrderChange,
  progress,
  r2Status,
  onPlayEpisode,
  onOpenGuide,
}: CatalogHomeProps) {
  const t = getUiText(lang);
  const [selectedSaga, setSelectedSaga] = useState<SagaId | 'all'>('all');
  const [selectedHeroine, setSelectedHeroine] = useState<HeroineName | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const orderedArcs = useMemo(
    () =>
      getOrderedArcs(
        watchOrder,
        {
          sagaId: selectedSaga,
          heroine: selectedHeroine,
          searchQuery,
        },
        arcs
      ),
    [arcs, watchOrder, selectedSaga, selectedHeroine, searchQuery]
  );

  const featuredArc = useMemo(() => {
    const firstInOrder = getOrderedArcs(watchOrder, undefined, arcs)[0];
    return firstInOrder ?? arcs[0];
  }, [arcs, watchOrder]);

  const featuredEpisode = featuredArc?.episodes[0];
  const rawOrderMeta = WATCH_ORDERS.find((o) => o.id === watchOrder) ?? WATCH_ORDERS[0];
  const activeOrderMeta =
    lang === 'en' ? { ...rawOrderMeta, ...WATCH_ORDER_TRANSLATIONS_EN[rawOrderMeta.id] } : rawOrderMeta;

  const totalEpisodes = useMemo(() => arcs.reduce((acc, a) => acc + a.episodes.length, 0), [arcs]);
  const completedCount = useMemo(
    () => Object.values(progress).filter((p) => p.completed).length,
    [progress]
  );

  const installmentMap = useMemo(() => {
    const map = new Map<string, (typeof INSTALLMENTS)[number]>();
    for (const inst of INSTALLMENTS) map.set(inst.id, inst);
    return map;
  }, []);

  const getArcCopy = (arc: StoryArc) => {
    if (lang === 'en' && ARC_TRANSLATIONS_EN[arc.id]) {
      return ARC_TRANSLATIONS_EN[arc.id];
    }
    return { summary: arc.summary, chronologyEra: arc.chronologyEra };
  };

  const getEpisodeCopy = (ep: Episode) => {
    if (lang === 'en' && EPISODE_TRANSLATIONS_EN[ep.id]) {
      return EPISODE_TRANSLATIONS_EN[ep.id];
    }
    return { title: ep.title, synopsis: ep.synopsis, flashFrameNote: ep.flashFrameNote };
  };

  const featuredArcCopy = featuredArc ? getArcCopy(featuredArc) : null;
  const featuredEpCopy = featuredEpisode ? getEpisodeCopy(featuredEpisode) : null;

  return (
    <main>
      {/* Hero Split Spotlight */}
      {featuredArc && featuredEpisode && featuredArcCopy && featuredEpCopy && (
        <section className="mx-auto max-w-[1400px] px-4 sm:px-8 pt-6 pb-10">
          {/* Language Switcher Utility Bar */}
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#F5F5F0]/10">
            <span className="text-xs font-mono text-[#F5F5F0]/60">
              {t.brand} · Monogatari Series Archive
            </span>
            <div
              role="group"
              aria-label={t.langSwitch.label}
              className="inline-flex items-center border border-[#F5F5F0]/20 bg-[#121212]"
            >
              <button
                type="button"
                data-testid="lang-vi-btn"
                aria-pressed={lang === 'vi'}
                onClick={() => onLangChange('vi')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'vi'
                    ? 'bg-[#F5F5F0] text-[#0A0A0A] font-semibold'
                    : 'text-[#F5F5F0]/70 hover:text-[#F5F5F0]'
                }`}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                data-testid="lang-en-btn"
                aria-pressed={lang === 'en'}
                onClick={() => onLangChange('en')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#F5F5F0] text-[#0A0A0A] font-semibold'
                    : 'text-[#F5F5F0]/70 hover:text-[#F5F5F0]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between border border-[#F5F5F0]/15 bg-[#121212] p-6 sm:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#E0A800] mb-4">
                  <span>
                    {activeOrderMeta.shortName} · {t.hero.openingTag}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredArcCopy.chronologyEra}</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-[#F5F5F0] leading-[1.08] mb-3 text-balance">
                  {featuredArc.title}
                </h1>
                <p className="font-mono text-sm text-[#F5F5F0]/60 mb-6">
                  {featuredArc.japaneseTitle} · {t.hero.narrator}: {featuredArc.narrator}
                </p>

                <p className="text-sm sm:text-base text-[#F5F5F0]/80 leading-relaxed max-w-prose mb-8">
                  {featuredArcCopy.summary}
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#F5F5F0]/65 border-t border-[#F5F5F0]/12 pt-5">
                  <span>
                    {t.hero.arcHeroine}: {featuredArc.heroine}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>{featuredEpisode.code}</span>
                  <span aria-hidden="true">/</span>
                  <span>{formatDuration(featuredEpisode.durationSec)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onPlayEpisode(featuredEpisode, featuredArc)}
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#D90429] text-[#F5F5F0] text-sm font-semibold hover:bg-[#b50322] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {t.hero.playBtn} {featuredEpisode.code}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenGuide}
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#F5F5F0]/25 text-sm font-medium text-[#F5F5F0] hover:border-[#F5F5F0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.hero.r2ArchBtn}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative border border-[#F5F5F0]/15 bg-[#121212] min-h-[280px] lg:min-h-[420px] overflow-hidden">
              <img
                src={featuredArc.coverImage}
                alt={`${featuredArc.title} — ${featuredArc.heroine}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/65 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-xs text-[#E0A800] mb-1">
                    {featuredEpCopy.flashFrameNote}
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#F5F5F0]">
                    {featuredEpCopy.title}
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="font-display text-5xl font-bold text-[#F5F5F0]/90 border border-[#F5F5F0]/30 bg-[#0A0A0A]/80 px-4 py-2 leading-none"
                >
                  {featuredArc.kanjiMark}
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Structural Metric Strip below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-t-0 border-[#F5F5F0]/15 bg-[#0F0F0F] divide-y lg:divide-y-0 lg:divide-x divide-[#F5F5F0]/12">
            <div className="p-4 sm:p-5">
              <div className="text-xs text-[#F5F5F0]/55 mb-1">{t.hero.statArcs}</div>
              <div className="font-mono text-lg font-semibold text-[#F5F5F0]">
                {t.hero.statArcsVal(arcs.length, totalEpisodes)}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs text-[#F5F5F0]/55 mb-1">{t.hero.statOrder}</div>
              <div className="font-mono text-lg font-semibold text-[#E0A800]">
                {activeOrderMeta.shortName}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs text-[#F5F5F0]/55 mb-1">{t.hero.statProgress}</div>
              <div className="font-mono text-lg font-semibold text-[#F5F5F0]">
                {t.hero.statProgressVal(completedCount, totalEpisodes)}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs text-[#F5F5F0]/55 mb-1">{t.hero.statDelivery}</div>
              <div className="font-mono text-lg font-semibold text-[#F5F5F0]">
                {r2Status?.configured
                  ? r2Status.streamMode === 'public'
                    ? t.hero.deliveryPublic
                    : t.hero.deliverySigned
                  : t.hero.deliveryLocal}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Watch Order Switcher */}
      <WatchOrderSwitcher value={watchOrder} lang={lang} onChange={onWatchOrderChange} />

      {/* Catalog Filter & Arc Archive */}
      <section id="catalog" className="mx-auto max-w-[1400px] px-4 sm:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-mono text-[#F5F5F0]/55 mb-2">
              {t.catalog.kickerPrefix} {activeOrderMeta.name}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F5F0]">
              {t.catalog.title}
            </h2>
          </div>

          {/* Search and Heroine Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <label htmlFor="catalog-search" className="sr-only">
                {t.catalog.searchLabel}
              </label>
              <Search className="w-4 h-4 text-[#F5F5F0]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 bg-[#141414] border border-[#F5F5F0]/18 text-sm text-[#F5F5F0] placeholder:text-[#F5F5F0]/40 focus:outline-none focus:border-[#E0A800]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="heroine-filter" className="sr-only">
                {t.catalog.heroineFilterLabel}
              </label>
              <SlidersHorizontal className="w-4 h-4 text-[#F5F5F0]/55 shrink-0" />
              <select
                id="heroine-filter"
                value={selectedHeroine}
                onChange={(e) => setSelectedHeroine(e.target.value as HeroineName | 'all')}
                className="bg-[#141414] border border-[#F5F5F0]/18 text-sm text-[#F5F5F0] px-3 py-2 focus:outline-none focus:border-[#E0A800]"
              >
                <option value="all">{t.catalog.allHeroines}</option>
                {HEROINES.map((heroine) => (
                  <option key={heroine} value={heroine}>
                    {heroine}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Saga Filter Segmented Controls */}
        <div
          role="tablist"
          aria-label="Saga filter"
          className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#F5F5F0]/12"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSaga === 'all'}
            onClick={() => setSelectedSaga('all')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedSaga === 'all'
                ? 'bg-[#F5F5F0] text-[#0A0A0A] border-[#F5F5F0] font-semibold'
                : 'bg-[#121212] text-[#F5F5F0]/70 border-[#F5F5F0]/15 hover:text-[#F5F5F0]'
            }`}
          >
            {t.catalog.allSagas}
          </button>
          {SAGAS.map((saga) => {
            const active = selectedSaga === saga.id;
            return (
              <button
                key={saga.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSaga(saga.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D90429] text-[#F5F5F0] border-[#D90429] font-semibold'
                    : 'bg-[#121212] text-[#F5F5F0]/70 border-[#F5F5F0]/15 hover:text-[#F5F5F0]'
                }`}
              >
                {saga.title}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {orderedArcs.length === 0 ? (
          <div className="border border-[#F5F5F0]/15 bg-[#121212] p-12 text-center">
            <div className="font-display text-2xl text-[#F5F5F0] mb-2">{t.catalog.emptyTitle}</div>
            <p className="text-sm text-[#F5F5F0]/60 mb-6">{t.catalog.emptyDesc}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedSaga('all');
                setSelectedHeroine('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 bg-[#F5F5F0] text-[#0A0A0A] text-xs font-semibold cursor-pointer"
            >
              {t.catalog.resetFilters}
            </button>
          </div>
        ) : (
          <div data-testid="arc-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orderedArcs.map((arc, index) => {
              const installment = installmentMap.get(arc.installmentId);
              const arcCompletedCount = arc.episodes.filter((ep) => progress[ep.id]?.completed).length;
              const arcCopy = getArcCopy(arc);

              return (
                <article
                  key={arc.id}
                  data-arc-id={arc.id}
                  className="border border-[#F5F5F0]/15 bg-[#121212] flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden border-b border-[#F5F5F0]/12 bg-[#0A0A0A]">
                      <img
                        src={arc.coverImage}
                        alt={`${arc.title} — ${arc.heroine}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />
                      <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
                        <span className="font-mono text-xs bg-[#0A0A0A]/90 text-[#F5F5F0] px-2.5 py-1 border border-[#F5F5F0]/20">
                          {String(index + 1).padStart(2, '0')} · {installment?.title ?? arc.installmentId}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-display text-2xl font-bold px-2.5 py-0.5 border bg-[#0A0A0A]/90"
                          style={{
                            color: arc.themeColor,
                            borderColor: `${arc.themeColor}55`,
                          }}
                        >
                          {arc.kanjiMark}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="font-mono text-xs text-[#E0A800] mb-0.5">
                          {arc.heroine} · {t.hero.narrator}: {arc.narrator}
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F5F0] leading-tight">
                          {arc.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#F5F5F0]/55 mb-3">
                        <span>{arc.japaneseTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{arcCopy.chronologyEra}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.catalog.completedLabel} {arcCompletedCount}/{arc.episodes.length}
                        </span>
                      </div>

                      <p className="text-sm text-[#F5F5F0]/78 leading-relaxed mb-5">
                        {arcCopy.summary}
                      </p>

                      <div className="border-t border-[#F5F5F0]/12 divide-y divide-[#F5F5F0]/10">
                        {arc.episodes.map((ep) => {
                          const epProgress = progress[ep.id];
                          const pct =
                            epProgress && epProgress.durationSec > 0
                              ? Math.min(100, Math.round((epProgress.positionSec / epProgress.durationSec) * 100))
                              : 0;
                          const isDone = epProgress?.completed;
                          const epCopy = getEpisodeCopy(ep);

                          return (
                            <button
                              key={ep.id}
                              type="button"
                              onClick={() => onPlayEpisode(ep, arc)}
                              className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-[#1A1A1A] px-2 -mx-2 transition-colors cursor-pointer group"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-mono text-[#F5F5F0]/55">
                                  <span className="text-[#E0A800]">{ep.code}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{formatDuration(ep.durationSec)}</span>
                                  {pct > 0 && !isDone && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#F5F5F0]/80">
                                        {t.catalog.watchingLabel} {pct}%
                                      </span>
                                    </>
                                  )}
                                </div>
                                <div className="text-sm font-medium text-[#F5F5F0] group-hover:text-[#E0A800] transition-colors truncate">
                                  {epCopy.title}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#E0A800]">
                                    <Check className="w-3.5 h-3.5" />
                                    {t.catalog.watchedBadge}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F0] bg-[#D90429] px-3 py-1.5">
                                    <Play className="w-3 h-3 fill-current" />
                                    {t.catalog.watchBtn}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
