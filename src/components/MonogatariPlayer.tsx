import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  StepBack,
  StepForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  WATCH_ORDERS,
  type StoryArc,
  type WatchOrderId,
} from '../data/monogatari-catalog';
import {
  DEFAULT_FPS,
  findEpisodeById,
  formatDuration,
  formatTimecode,
  getActiveSubtitleCues,
  getNextEpisode,
  getOrderedEpisodes,
  getPreviousEpisode,
  parseVttOrAss,
  stepFrame,
  type SubtitleCue,
} from '../lib/watch-order';
import {
  EPISODE_TRANSLATIONS_EN,
  getUiText,
  WATCH_ORDER_TRANSLATIONS_EN,
  type UiLanguage,
} from '../lib/i18n';
import type { EpisodeStreamPayload } from '../lib/r2';
import type { WatchProgressRecord } from '../lib/store';
import { WatchOrderSwitcher } from './WatchOrderSwitcher';

interface MonogatariPlayerProps {
  arcs: StoryArc[];
  episodeId: string;
  watchOrder: WatchOrderId;
  lang: UiLanguage;
  onLangChange: (lang: UiLanguage) => void;
  onWatchOrderChange: (order: WatchOrderId) => void;
  progress: Record<string, WatchProgressRecord>;
  onSaveProgress: (record: {
    episodeId: string;
    positionSec: number;
    durationSec: number;
    completed: boolean;
  }) => void;
  onSelectEpisode: (episodeId: string) => void;
  onBackToCatalog: () => void;
}

export function MonogatariPlayer({
  arcs,
  episodeId,
  watchOrder,
  lang,
  onLangChange,
  onWatchOrderChange,
  progress,
  onSaveProgress,
  onSelectEpisode,
  onBackToCatalog,
}: MonogatariPlayerProps) {
  const t = getUiText(lang);
  const match = useMemo(() => findEpisodeById(episodeId, arcs), [episodeId, arcs]);
  const episode = match?.episode;
  const arc = match?.arc;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastSavedSecRef = useRef<number>(0);

  const [streamData, setStreamData] = useState<EpisodeStreamPayload | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [loadingStream, setLoadingStream] = useState(true);
  const [transportMode, setTransportMode] = useState<'hls' | 'mp4'>('hls');

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [theaterMode, setTheaterMode] = useState(false);
  const [qualityLevels, setQualityLevels] = useState<Array<{ index: number; label: string }>>([]);
  const [selectedQuality, setSelectedQuality] = useState<number>(-1);
  const [resumeBannerSec, setResumeBannerSec] = useState<number | null>(null);

  const [subLang, setSubLang] = useState<'vi' | 'en' | 'ja' | 'off'>(lang === 'en' ? 'en' : 'vi');
  const [subCues, setSubCues] = useState<SubtitleCue[]>([]);
  const [subFontSize, setSubFontSize] = useState<number>(22);
  const [subOffsetMs, setSubOffsetMs] = useState<number>(0);
  const [showSubPanel, setShowSubPanel] = useState(false);

  const orderedQueue = useMemo(() => getOrderedEpisodes(watchOrder, arcs), [watchOrder, arcs]);
  const nextEpisode = useMemo(
    () => getNextEpisode(episodeId, watchOrder, arcs),
    [episodeId, watchOrder, arcs]
  );
  const prevEpisode = useMemo(
    () => getPreviousEpisode(episodeId, watchOrder, arcs),
    [episodeId, watchOrder, arcs]
  );

  useEffect(() => {
    let cancelled = false;
    setLoadingStream(true);
    setStreamError(null);
    setCurrentTime(0);
    setIsPlaying(false);

    fetch(`/api/stream/${encodeURIComponent(episodeId)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load stream.');
        return json as EpisodeStreamPayload;
      })
      .then((data) => {
        if (cancelled) return;
        setStreamData(data);
        setLoadingStream(false);
        const saved = progress[episodeId];
        if (saved && saved.positionSec > 1 && saved.positionSec < (saved.durationSec || 9999) - 5) {
          setResumeBannerSec(saved.positionSec);
        } else {
          setResumeBannerSec(null);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setStreamError(err instanceof Error ? err.message : 'Stream connection error.');
        setLoadingStream(false);
      });

    return () => {
      cancelled = true;
    };
  }, [episodeId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamData) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    setQualityLevels([]);
    setSelectedQuality(-1);

    if (transportMode === 'hls' && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hlsRef.current = hls;
      hls.loadSource(streamData.hlsUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        const levels = data.levels.map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
        }));
        setQualityLevels(levels);
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          setTransportMode('mp4');
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    } else if (transportMode === 'hls' && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamData.hlsUrl;
    } else {
      video.src = streamData.mp4Url;
    }
  }, [streamData, transportMode]);

  useEffect(() => {
    if (!streamData || subLang === 'off') {
      setSubCues([]);
      return;
    }
    const track = streamData.subtitles.find((s) => s.lang === subLang);
    if (!track) {
      setSubCues([]);
      return;
    }

    let cancelled = false;
    fetch(track.url)
      .then((res) => res.text())
      .then((text) => {
        if (cancelled) return;
        setSubCues(parseVttOrAss(text, track.format));
      })
      .catch(() => {
        if (!cancelled) setSubCues([]);
      });

    return () => {
      cancelled = true;
    };
  }, [streamData, subLang]);

  const handleTogglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, []);

  const handleStepFrame = useCallback((direction: -1 | 1) => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
    }
    const maxDur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 24;
    const { nextTimeSec } = stepFrame(video.currentTime, direction, maxDur, DEFAULT_FPS);
    video.currentTime = nextTimeSec;
    setCurrentTime(nextTimeSec);
  }, []);

  const handleSeek = useCallback((targetSec: number) => {
    const video = videoRef.current;
    if (!video) return;
    const maxDur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : targetSec;
    const clamped = Math.max(0, Math.min(maxDur, targetSec));
    video.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === ',' || e.key === '<') {
        e.preventDefault();
        handleStepFrame(-1);
      } else if (e.key === '.' || e.key === '>') {
        e.preventDefault();
        handleStepFrame(1);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSeek((videoRef.current?.currentTime ?? 0) - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSeek((videoRef.current?.currentTime ?? 0) + 5);
      } else if (e.key.toLowerCase() === 't') {
        setTheaterMode((v) => !v);
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((m) => {
          if (videoRef.current) videoRef.current.muted = !m;
          return !m;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepFrame, handleTogglePlay, handleSeek]);

  const handleQualityChange = (levelIdx: number) => {
    setSelectedQuality(levelIdx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIdx;
    }
  };

  const handleSkipOpEd = () => {
    if (!episode) return;
    const videoDur = duration || episode.durationSec;
    if (currentTime >= episode.opStartSec && currentTime <= episode.opEndSec && episode.opEndSec > 0) {
      handleSeek(Math.min(videoDur, episode.opEndSec));
    } else if (currentTime >= episode.edStartSec && currentTime <= episode.edEndSec && episode.edEndSec > 0) {
      handleSeek(Math.min(videoDur, episode.edEndSec));
    } else {
      handleSeek(Math.min(videoDur, currentTime + 5));
    }
  };

  const handleToggleFullscreen = () => {
    const container = playerContainerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  };

  if (!episode || !arc) {
    return (
      <main className="mx-auto max-w-[1200px] px-4 sm:px-8 py-16 text-center">
        <h1 className="font-display text-3xl text-[#F5F5F0] mb-4">{t.catalog.emptyTitle}</h1>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="px-5 py-2.5 bg-[#D90429] text-[#F5F5F0] text-sm font-semibold cursor-pointer"
        >
          {t.player.backToLibrary}
        </button>
      </main>
    );
  }

  const epCopy =
    lang === 'en' && EPISODE_TRANSLATIONS_EN[episode.id]
      ? EPISODE_TRANSLATIONS_EN[episode.id]
      : { title: episode.title, synopsis: episode.synopsis, flashFrameNote: episode.flashFrameNote };

  const activeCues = getActiveSubtitleCues(subCues, currentTime, subOffsetMs);
  const currentFrame = Math.round(currentTime * DEFAULT_FPS);
  const effectiveDuration = duration > 0 ? duration : episode.durationSec;
  const isCompleted = Boolean(progress[episode.id]?.completed);
  const inOpWindow = episode.opEndSec > 0 && currentTime >= episode.opStartSec && currentTime <= episode.opEndSec;
  const inEdWindow = episode.edEndSec > 0 && currentTime >= episode.edStartSec && currentTime <= episode.edEndSec;
  const rawOrderName = WATCH_ORDERS.find((o) => o.id === watchOrder)?.shortName ?? 'Light Novel';
  const activeOrderName =
    lang === 'en' ? WATCH_ORDER_TRANSLATIONS_EN[watchOrder].shortName : rawOrderName;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6">
      {/* Breadcrumb, Stream Mode & Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#F5F5F0]/70 hover:text-[#F5F5F0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.player.backToLibrary}
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#F5F5F0]/65">
            <span>{arc.title}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#E0A800]">{episode.code}</span>
            <span aria-hidden="true">/</span>
            <span>
              {streamData?.deliveryMode === 'r2-signed'
                ? t.player.deliverySigned
                : streamData?.deliveryMode === 'r2-public'
                  ? t.player.deliveryPublic
                  : t.player.deliveryLocal}
            </span>
          </div>

          <div
            role="group"
            aria-label={t.langSwitch.label}
            className="inline-flex items-center border border-[#F5F5F0]/20 bg-[#121212]"
          >
            <button
              type="button"
              onClick={() => onLangChange('vi')}
              className={`px-2.5 py-1 text-xs cursor-pointer ${
                lang === 'vi' ? 'bg-[#F5F5F0] text-[#0A0A0A] font-semibold' : 'text-[#F5F5F0]/70'
              }`}
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`px-2.5 py-1 text-xs cursor-pointer ${
                lang === 'en' ? 'bg-[#F5F5F0] text-[#0A0A0A] font-semibold' : 'text-[#F5F5F0]/70'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${theaterMode ? 'gap-8' : 'lg:grid-cols-12 gap-6'}`}>
        {/* Primary Video Stage */}
        <section className={theaterMode ? 'w-full' : 'lg:col-span-8 xl:col-span-9'}>
          <div
            ref={playerContainerRef}
            className="relative bg-black border border-[#F5F5F0]/20 overflow-hidden"
          >
            <div className="relative aspect-video bg-black flex items-center justify-center">
              <video
                ref={videoRef}
                data-testid="monogatari-video"
                playsInline
                crossOrigin="anonymous"
                onClick={handleTogglePlay}
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  setDuration(vid.duration || 0);
                  vid.volume = volume;
                  vid.muted = muted;
                  vid.playbackRate = playbackRate;
                }}
                onTimeUpdate={(e) => {
                  const tSec = e.currentTarget.currentTime;
                  const dSec = e.currentTarget.duration || effectiveDuration;
                  setCurrentTime(tSec);
                  if (Math.abs(tSec - lastSavedSecRef.current) >= 3) {
                    lastSavedSecRef.current = tSec;
                    onSaveProgress({
                      episodeId: episode.id,
                      positionSec: tSec,
                      durationSec: dSec,
                      completed: dSec > 0 && tSec / dSec >= 0.9,
                    });
                  }
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  onSaveProgress({
                    episodeId: episode.id,
                    positionSec: effectiveDuration,
                    durationSec: effectiveDuration,
                    completed: true,
                  });
                }}
                className="w-full h-full object-contain cursor-pointer"
              />

              {loadingStream && (
                <div className="absolute inset-0 bg-[#0A0A0A]/85 flex items-center justify-center">
                  <span className="font-mono text-xs text-[#F5F5F0]/80">{t.player.loadingStream}</span>
                </div>
              )}

              {streamError && (
                <div className="absolute inset-0 bg-[#0A0A0A]/90 flex flex-col items-center justify-center p-6 text-center">
                  <p className="text-sm text-[#D90429] mb-2">{streamError}</p>
                  <button
                    type="button"
                    onClick={() => setTransportMode((m) => (m === 'hls' ? 'mp4' : 'hls'))}
                    className="px-4 py-2 bg-[#F5F5F0] text-[#0A0A0A] text-xs font-semibold cursor-pointer"
                  >
                    {t.player.switchToMp4}
                  </button>
                </div>
              )}

              {/* Custom Subtitle Overlay (.ass / .vtt) */}
              {subLang !== 'off' && activeCues.length > 0 && (
                <div
                  data-testid="subtitle-overlay"
                  className="pointer-events-none absolute inset-x-4 bottom-8 flex flex-col items-center gap-2 text-center"
                >
                  {activeCues.map((cue) => (
                    <div
                      key={cue.id}
                      style={{ fontSize: `${subFontSize}px` }}
                      className={`px-4 py-1.5 leading-snug whitespace-pre-line max-w-3xl ${
                        cue.isFlashNote
                          ? 'bg-[#D90429] text-[#F5F5F0] font-display font-semibold tracking-wide border border-[#F5F5F0]/40'
                          : 'bg-[#0A0A0A]/82 text-[#F5F5F0] font-sans font-medium'
                      }`}
                    >
                      {cue.speaker && (
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-[#E0A800] mb-0.5">
                          {cue.speaker}
                        </span>
                      )}
                      {cue.text}
                    </div>
                  ))}
                </div>
              )}

              {(inOpWindow || inEdWindow) && (
                <button
                  type="button"
                  onClick={handleSkipOpEd}
                  className="absolute right-4 bottom-4 px-4 py-2 bg-[#F5F5F0] text-[#0A0A0A] text-xs font-semibold hover:bg-[#E0A800] transition-colors cursor-pointer"
                >
                  {inOpWindow ? t.player.skipOp : t.player.skipEd}
                </button>
              )}

              {resumeBannerSec !== null && (
                <div className="absolute left-4 bottom-4 flex items-center gap-3 bg-[#0A0A0A]/92 border border-[#E0A800]/60 px-4 py-2.5 text-xs">
                  <span className="font-mono text-[#F5F5F0]">
                    {t.player.resumeFrom} {formatDuration(resumeBannerSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handleSeek(resumeBannerSec);
                      setResumeBannerSec(null);
                    }}
                    className="px-2.5 py-1 bg-[#E0A800] text-[#0A0A0A] font-semibold cursor-pointer"
                  >
                    {t.player.jumpTo}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeBannerSec(null)}
                    className="text-[#F5F5F0]/60 hover:text-[#F5F5F0] cursor-pointer"
                  >
                    {t.player.dismiss}
                  </button>
                </div>
              )}
            </div>

            {/* Player Control Bar */}
            <div className="bg-[#111111] border-t border-[#F5F5F0]/15 p-3 sm:p-4 space-y-3">
              <div className="flex items-center gap-3">
                <span data-testid="timecode-readout" className="font-mono text-xs text-[#E0A800] shrink-0">
                  {formatTimecode(currentTime, DEFAULT_FPS)}
                </span>
                <input
                  aria-label="Video seek timeline"
                  type="range"
                  min={0}
                  max={effectiveDuration}
                  step={0.04}
                  value={Math.min(currentTime, effectiveDuration)}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="w-full accent-[#D90429] cursor-pointer h-1.5"
                />
                <span className="font-mono text-xs text-[#F5F5F0]/60 shrink-0">
                  {formatDuration(effectiveDuration)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-label={isPlaying ? t.player.pause : t.player.play}
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D90429] text-[#F5F5F0] text-xs font-semibold hover:bg-[#b50322] transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    {isPlaying ? t.player.pause : t.player.play}
                  </button>

                  <div className="flex items-center border border-[#F5F5F0]/20 bg-[#181818]">
                    <button
                      type="button"
                      aria-label={t.player.stepBackTitle}
                      title={t.player.stepBackTitle}
                      onClick={() => handleStepFrame(-1)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-mono text-[#F5F5F0] hover:bg-[#242424] cursor-pointer"
                    >
                      <StepBack className="w-3.5 h-3.5" />
                      -1F
                    </button>
                    <span
                      data-testid="frame-counter"
                      className="px-2.5 py-2 text-xs font-mono text-[#E0A800] border-x border-[#F5F5F0]/15"
                    >
                      FRAME {String(currentFrame).padStart(5, '0')}
                    </span>
                    <button
                      type="button"
                      aria-label={t.player.stepFwdTitle}
                      title={t.player.stepFwdTitle}
                      onClick={() => handleStepFrame(1)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-mono text-[#F5F5F0] hover:bg-[#242424] cursor-pointer"
                    >
                      +1F
                      <StepForward className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSkipOpEd}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#F5F5F0]/18 text-xs font-medium text-[#F5F5F0]/85 hover:border-[#F5F5F0] cursor-pointer"
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    {t.player.skipOpEd}
                  </button>

                  <div className="hidden sm:flex items-center gap-2 pl-1">
                    <button
                      type="button"
                      aria-label={muted ? 'Unmute' : 'Mute'}
                      onClick={() => {
                        const next = !muted;
                        setMuted(next);
                        if (videoRef.current) videoRef.current.muted = next;
                      }}
                      className="p-1.5 text-[#F5F5F0]/75 hover:text-[#F5F5F0] cursor-pointer"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      aria-label="Volume"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        setMuted(val === 0);
                        if (videoRef.current) {
                          videoRef.current.volume = val;
                          videoRef.current.muted = val === 0;
                        }
                      }}
                      className="w-16 accent-[#E0A800] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSubPanel((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 border text-xs font-medium cursor-pointer ${
                      showSubPanel || subLang !== 'off'
                        ? 'border-[#E0A800] text-[#E0A800]'
                        : 'border-[#F5F5F0]/18 text-[#F5F5F0]/75'
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5" />
                    {t.player.subtitles} ({subLang === 'off' ? t.player.subOff : subLang.toUpperCase()})
                  </button>

                  <label htmlFor="quality-select" className="sr-only">
                    {t.player.qualityLabel}
                  </label>
                  <select
                    id="quality-select"
                    value={transportMode === 'mp4' ? 'mp4' : String(selectedQuality)}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'mp4') {
                        setTransportMode('mp4');
                      } else {
                        if (transportMode !== 'hls') setTransportMode('hls');
                        handleQualityChange(Number(val));
                      }
                    }}
                    className="bg-[#181818] border border-[#F5F5F0]/18 px-2.5 py-2 text-xs font-mono text-[#F5F5F0]"
                  >
                    <option value="-1">HLS Auto</option>
                    {qualityLevels.map((lvl) => (
                      <option key={lvl.index} value={lvl.index}>
                        HLS {lvl.label}
                      </option>
                    ))}
                    <option value="mp4">MP4 Range</option>
                  </select>

                  <label htmlFor="speed-select" className="sr-only">
                    {t.player.speedLabel}
                  </label>
                  <select
                    id="speed-select"
                    value={playbackRate}
                    onChange={(e) => {
                      const rate = Number(e.target.value);
                      setPlaybackRate(rate);
                      if (videoRef.current) videoRef.current.playbackRate = rate;
                    }}
                    className="bg-[#181818] border border-[#F5F5F0]/18 px-2 py-2 text-xs font-mono text-[#F5F5F0]"
                  >
                    <option value={0.5}>0.5x</option>
                    <option value={1}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                    <option value={2}>2.0x</option>
                  </select>

                  <button
                    type="button"
                    aria-label={theaterMode ? t.player.theaterExit : t.player.theaterEnter}
                    onClick={() => setTheaterMode((v) => !v)}
                    className="p-2 border border-[#F5F5F0]/18 text-[#F5F5F0]/80 hover:text-[#F5F5F0] cursor-pointer"
                  >
                    {theaterMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="px-2.5 py-2 border border-[#F5F5F0]/18 text-xs font-mono text-[#F5F5F0]/80 hover:text-[#F5F5F0] cursor-pointer"
                  >
                    {t.player.fullscreen}
                  </button>
                </div>
              </div>

              {showSubPanel && (
                <div className="border-t border-[#F5F5F0]/12 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label htmlFor="sub-lang-select" className="block font-mono text-[#F5F5F0]/60 mb-1.5">
                      {t.player.subLangLabel}
                    </label>
                    <select
                      id="sub-lang-select"
                      value={subLang}
                      onChange={(e) => setSubLang(e.target.value as 'vi' | 'en' | 'ja' | 'off')}
                      className="w-full bg-[#181818] border border-[#F5F5F0]/20 px-3 py-2 text-[#F5F5F0]"
                    >
                      <option value="vi">Tiếng Việt (ASS/VTT)</option>
                      <option value="en">English (VTT)</option>
                      <option value="ja">日本語 (VTT)</option>
                      <option value="off">{t.player.subOff}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sub-size-range" className="block font-mono text-[#F5F5F0]/60 mb-1.5">
                      {t.player.subSizeLabel}: {subFontSize}px
                    </label>
                    <input
                      id="sub-size-range"
                      type="range"
                      min={16}
                      max={32}
                      step={2}
                      value={subFontSize}
                      onChange={(e) => setSubFontSize(Number(e.target.value))}
                      className="w-full accent-[#E0A800]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between font-mono text-[#F5F5F0]/60 mb-1.5">
                      <span>
                        {t.player.subOffsetLabel}: {subOffsetMs > 0 ? `+${subOffsetMs}` : subOffsetMs}ms
                      </span>
                      <button
                        type="button"
                        onClick={() => setSubOffsetMs(0)}
                        className="inline-flex items-center gap-1 text-[#E0A800] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        0ms
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSubOffsetMs((v) => Math.max(-2000, v - 100))}
                        className="flex-1 py-1.5 bg-[#181818] border border-[#F5F5F0]/20 hover:border-[#F5F5F0] cursor-pointer font-mono"
                      >
                        -100ms
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubOffsetMs((v) => Math.min(2000, v + 100))}
                        className="flex-1 py-1.5 bg-[#181818] border border-[#F5F5F0]/20 hover:border-[#F5F5F0] cursor-pointer font-mono"
                      >
                        +100ms
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 border border-[#F5F5F0]/15 bg-[#121212] p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#F5F5F0]/12">
              <div>
                <div className="font-mono text-xs text-[#E0A800] mb-1">
                  {arc.title} · {arc.japaneseTitle} · {t.hero.arcHeroine}: {episode.heroine}
                </div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F5F0]">
                  {epCopy.title}
                </h1>
                <div className="font-mono text-xs text-[#F5F5F0]/55 mt-1">
                  {episode.japaneseTitle} · {t.hero.narrator}: {episode.narrator}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onSaveProgress({
                      episodeId: episode.id,
                      positionSec: currentTime,
                      durationSec: effectiveDuration,
                      completed: !isCompleted,
                    })
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                    isCompleted
                      ? 'bg-[#E0A800] text-[#0A0A0A] border-[#E0A800]'
                      : 'bg-[#181818] text-[#F5F5F0] border-[#F5F5F0]/25 hover:border-[#F5F5F0]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted ? t.player.markedWatched : t.player.markWatched}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#F5F5F0]/55 mb-2">
                  {t.player.synopsisTitle}
                </h2>
                <p className="text-sm text-[#F5F5F0]/80 leading-relaxed">{epCopy.synopsis}</p>
              </div>
              <div className="border border-[#F5F5F0]/12 bg-[#0D0D0D] p-4">
                <div className="font-mono text-xs text-[#D90429] mb-1.5">
                  {t.player.flashNoteTitle}
                </div>
                <p className="text-xs text-[#F5F5F0]/75 leading-relaxed mb-3">
                  {epCopy.flashFrameNote}
                </p>
                <div className="font-mono text-[11px] text-[#F5F5F0]/50 truncate">
                  R2 HLS Key: {episode.r2HlsKey}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#F5F5F0]/12 flex flex-wrap items-center justify-between gap-4">
              {prevEpisode ? (
                <button
                  type="button"
                  onClick={() => onSelectEpisode(prevEpisode.id)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#F5F5F0]/75 hover:text-[#F5F5F0] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {t.player.prevPrefix}: {prevEpisode.code} —{' '}
                  {lang === 'en' && EPISODE_TRANSLATIONS_EN[prevEpisode.id]
                    ? EPISODE_TRANSLATIONS_EN[prevEpisode.id].title
                    : prevEpisode.title}
                </button>
              ) : (
                <span className="text-xs font-mono text-[#F5F5F0]/40">
                  {t.player.openingOfOrder(activeOrderName)}
                </span>
              )}

              {nextEpisode && (
                <button
                  type="button"
                  data-testid="auto-next-button"
                  onClick={() => onSelectEpisode(nextEpisode.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5F5F0] text-[#0A0A0A] text-xs font-semibold hover:bg-[#E0A800] transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  {t.player.nextPrefix} ({activeOrderName}): {nextEpisode.code}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Dynamic Auto-Next Queue Sidebar */}
        <aside className={theaterMode ? 'w-full' : 'lg:col-span-4 xl:col-span-3'}>
          <div className="border border-[#F5F5F0]/15 bg-[#121212] p-4 sm:p-5 space-y-5">
            <WatchOrderSwitcher
              value={watchOrder}
              lang={lang}
              onChange={onWatchOrderChange}
              compact
            />

            <div className="border-t border-[#F5F5F0]/12 pt-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="font-display text-xl font-semibold text-[#F5F5F0]">
                  {t.player.queueTitle}
                </h2>
                <span className="font-mono text-xs text-[#F5F5F0]/55">
                  {orderedQueue.length} {t.player.episodesUnit}
                </span>
              </div>

              <div
                data-testid="player-queue"
                className="space-y-2 max-h-[540px] overflow-y-auto pr-1"
              >
                {orderedQueue.map((item, idx) => {
                  const isCurrent = item.id === episode.id;
                  const isNext = nextEpisode?.id === item.id;
                  const done = Boolean(progress[item.id]?.completed);
                  const itemTitle =
                    lang === 'en' && EPISODE_TRANSLATIONS_EN[item.id]
                      ? EPISODE_TRANSLATIONS_EN[item.id].title
                      : item.title;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-queue-ep={item.id}
                      onClick={() => onSelectEpisode(item.id)}
                      className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#D90429] text-[#F5F5F0] border-[#D90429]'
                          : isNext
                            ? 'bg-[#1D1A12] text-[#F5F5F0] border-[#E0A800]/60 hover:border-[#E0A800]'
                            : 'bg-[#161616] text-[#F5F5F0]/85 border-[#F5F5F0]/10 hover:border-[#F5F5F0]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-1">
                        <span className={isCurrent ? 'text-[#F5F5F0]' : 'text-[#E0A800]'}>
                          {String(idx + 1).padStart(2, '0')} · {item.code}
                        </span>
                        <span className="opacity-75">
                          {isCurrent
                            ? t.player.nowPlaying
                            : isNext
                              ? t.player.upNext
                              : done
                                ? t.catalog.watchedBadge
                                : formatDuration(item.durationSec)}
                        </span>
                      </div>
                      <div className="text-xs font-semibold leading-snug truncate">{itemTitle}</div>
                      <div className="text-[11px] opacity-70 truncate mt-0.5">{item.heroine}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
