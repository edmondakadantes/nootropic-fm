import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  Cpu,
  Flame,
  Headphones,
  Layers,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import type { ResolvedThemeMode } from '../lib/circadianTheme';

export interface ExplodedChapter {
  index: number;
  id: string;
  shortLabel: string;
  pillSubtitle: string;
  partTag: string;
  svgLabel: string;
  svgSubline: string;
  wowHeadline: string;
  humanTakeaway: string;
  innerWorkExplanation: string;
  exclusiveProofPill: string;
  rangeStartSec: number;
  rangeEndSec: number;
  seekSec: number;
  anchorX: number;
  anchorY: number;
  dayAnchorX: number;
  dayAnchorY: number;
  elbowY: number;
  align: 'left' | 'right';
  accent: 'emerald' | 'cyan';
  isLock?: boolean;
}

const DEFAULT_DURATION_SEC = 12.0;

export const EXPLODED_CHAPTERS: ExplodedChapter[] = [
  {
    index: 0,
    id: 'magnetic-architecture',
    shortLabel: '01 · Smart Ring',
    pillSubtitle: '6-in-1 Body + Sound',
    partTag: 'PART 01 / 06 · CORDLESS ORBITAL RING',
    svgLabel: '6 MINI-LABS IN ONE EARBUD',
    svgSubline: 'Reads your body in-ear and tunes your music live',
    wowHeadline: 'Looks like sleek jewelry. Works like a live mind-tuning lab.',
    humanTakeaway:
      'Ordinary earbuds only push sound out. Earbuds Pro sense how you feel and adjust the sound back.',
    innerWorkExplanation:
      'Inside this stemless aluminum ring sit six miniature layers working as one: two tiny body sensors, two studio speakers, a pure lossless wireless chip, and a noise-blocking seal. Put them in once, press play, and the earbud adapts to you hands-free.',
    exclusiveProofPill: 'Proof: CNC Aluminum + Sapphire Core',
    rangeStartSec: 0.0,
    rangeEndSec: 2.0,
    seekSec: 0.9,
    anchorX: 167,
    anchorY: 332,
    dayAnchorX: 163,
    dayAnchorY: 336,
    elbowY: 152,
    align: 'right',
    accent: 'emerald',
  },
  {
    index: 1,
    id: 'thermal-sensor',
    shortLabel: '02 · Stress Sensor',
    pillSubtitle: 'Feels Tension Early',
    partTag: 'PART 02 / 06 · IN-EAR WARMTH SENSOR',
    svgLabel: 'FEELS MENTAL TENSION RISING',
    svgSubline: 'Spots subtle ear-warmth changes when stress or fatigue builds',
    wowHeadline: 'It feels the shift before you do.',
    humanTakeaway:
      'Notices when you start feeling tense or drained — and calms or lifts your music automatically.',
    innerWorkExplanation:
      'Your inner ear subtly shifts warmth as mental tension rises or settles. This tiny contactless sensor spots that change early and tells the AI to smooth or energize your sound in real time — without you touching a single button.',
    exclusiveProofPill: 'Proof: In-Ear Thermal Micro-Sensor',
    rangeStartSec: 2.0,
    rangeEndSec: 4.0,
    seekSec: 3.0,
    anchorX: 652,
    anchorY: 339,
    dayAnchorX: 696,
    dayAnchorY: 337,
    elbowY: 152,
    align: 'left',
    accent: 'cyan',
  },
  {
    index: 2,
    id: 'ppg-hrv-array',
    shortLabel: '03 · Pulse Sensor',
    pillSubtitle: 'Reads Heartbeat Live',
    partTag: 'PART 03 / 06 · IN-EAR LIGHT PULSE SENSOR',
    svgLabel: 'READS YOUR HEARTBEAT IN-EAR',
    svgSubline: 'Syncs the gentle wave of your music to your live pulse',
    wowHeadline: 'Sound that breathes with your heartbeat.',
    humanTakeaway:
      'Zero smartwatch or chest strap needed — your ear gives a cleaner pulse reading than your wrist.',
    innerWorkExplanation:
      'A gentle light sensor resting inside your ear reads the exact timing between your heartbeats, even while you move. When your pulse races, the music slows its calming wave until your body naturally settles into steady, effortless focus.',
    exclusiveProofPill: 'Proof: Optical PPG Heartbeat (HRV) Array',
    rangeStartSec: 4.0,
    rangeEndSec: 6.0,
    seekSec: 5.0,
    anchorX: 500,
    anchorY: 339,
    dayAnchorX: 541,
    dayAnchorY: 338,
    elbowY: 152,
    align: 'right',
    accent: 'emerald',
  },
  {
    index: 3,
    id: 'neural-core',
    shortLabel: '04 · Dual Speakers',
    pillSubtitle: 'Focus Pulse + Rich Bass',
    partTag: 'PART 04 / 06 · TWO DEDICATED SPEAKERS PER EAR',
    svgLabel: 'TWO SPEAKERS. ZERO MUDDY SOUND.',
    svgSubline: 'One speaker plays warm bass; a second keeps focus rhythms crisp',
    wowHeadline: 'Deep tunnel focus — woven into music you actually love.',
    humanTakeaway:
      'Why two speakers per ear? So warm bass never blurs the delicate focus rhythm.',
    innerWorkExplanation:
      'Single-speaker earbuds mash heavy bass and subtle focus rhythms together until both sound muddy. Here, one speaker delivers rich, warm bass while a second ultra-fast speaker keeps the focus rhythm crystal clear for hours without ear fatigue.',
    exclusiveProofPill: 'Proof: 10 mm Beryllium Woofer + Precision Armature',
    rangeStartSec: 6.0,
    rangeEndSec: 8.0,
    seekSec: 7.0,
    anchorX: 799,
    anchorY: 337,
    dayAnchorX: 834,
    dayAnchorY: 340,
    elbowY: 152,
    align: 'left',
    accent: 'emerald',
  },
  {
    index: 4,
    id: 'lossless-silicon',
    shortLabel: '05 · Pure Wireless',
    pillSubtitle: 'Zero Bluetooth Blur',
    partTag: 'PART 05 / 06 · LOSSLESS STUDIO WIRELESS CHIP',
    svgLabel: 'KEEPS WHAT BLUETOOTH ERASES',
    svgSubline: 'Preserves quiet focus pulses normal wireless audio deletes',
    wowHeadline: 'Saves the magic detail normal Bluetooth throws away.',
    humanTakeaway:
      'Regular Bluetooth shrinks audio like a blurry photo — accidentally erasing the quiet focus pulse.',
    innerWorkExplanation:
      'To shrink music files, ordinary wireless earbuds strip out the quietest background details — the exact layer where our gentle focus rhythm lives. This custom wireless chip streams studio-pure sound with zero wires, keeping every micro-pulse 100% intact.',
    exclusiveProofPill: 'Proof: 24-bit / 48 kHz Lossless + LE Audio LC3',
    rangeStartSec: 8.0,
    rangeEndSec: 10.0,
    seekSec: 9.0,
    anchorX: 341,
    anchorY: 336,
    dayAnchorX: 356,
    dayAnchorY: 337,
    elbowY: 152,
    align: 'right',
    accent: 'cyan',
  },
  {
    index: 5,
    id: 'cortex-seal-lock',
    shortLabel: '06 · 3D Sound Seal',
    pillSubtitle: 'Blocks Noise + Locks In',
    partTag: 'PART 06 / 06 · ACOUSTIC SEAL + MAGNETIC SNAP',
    svgLabel: 'TRUE LEFT / RIGHT 3D SOUND LOCK',
    svgSubline: 'Blocks room chatter and snaps all 6 layers into one sleek earbud',
    wowHeadline: 'Seal in. Snap shut. 100% closed loop.',
    humanTakeaway:
      'Keeps Left and Right ear signals 100% separate so a 3D focus bubble forms cleanly inside your head.',
    innerWorkExplanation:
      'Soft memory-foam tips hush outside noise and stop Left and Right sound from mixing — creating an unmistakable 3D focus space. Snapped together magnetically, all six layers become one featherlight cordless earbud that feels and tunes your state live.',
    exclusiveProofPill: 'Proof: True Left/Right Seal · Full Loop Ready',
    rangeStartSec: 10.0,
    rangeEndSec: 12.0,
    seekSec: 11.65,
    anchorX: 406,
    anchorY: 321,
    dayAnchorX: 431,
    dayAnchorY: 339,
    elbowY: 152,
    align: 'right',
    accent: 'emerald',
    isLock: true,
  },
];

const CHAPTER_ICONS = [Layers, Flame, Activity, Waves, Cpu, Headphones] as const;

const COMPARISON_TIERS = [
  {
    id: 'generic',
    label: 'Ordinary Apps + Regular Earbuds',
    badge: 'BLIND SOUND · ZERO FEEDBACK',
    headline: 'Plays the exact same track no matter how you feel.',
    points: [
      'Has zero idea if you are stressed, tired, or already focused',
      'Standard Bluetooth compression blurs out delicate focus pulses',
      'Heavy consumer bass drowns out subtle calming rhythms',
    ],
    highlight: false,
  },
  {
    id: 'browser',
    label: 'app.nootropic.fm + Your Current Earbuds',
    badge: 'SMART SOUND (FREE IN BROWSER TODAY)',
    headline: 'Personalized to your goal — try it right now in 30 seconds.',
    points: [
      'Builds custom study-backed focus & calm music from your check-in',
      'Measures your real reaction speed before and after sessions',
      'Works today on any sealed earbuds (manual check-in, no live pulse sensor)',
    ],
    highlight: false,
  },
  {
    id: 'closed-loop',
    label: 'app.nootropic.fm + Earbuds Pro ($249)',
    badge: 'THE WOW LEAP · LIVE BODY-READING AI',
    headline: 'Feels your pulse & stress in-ear. Adapts the sound automatically.',
    points: [
      'Reads heartbeat & tension shifts straight from your ear — zero watch needed',
      'Dual speakers + lossless wireless keep every focus pulse crystal clear',
      'Adjusts your music second by second while you work, study, or unwind',
    ],
    highlight: true,
  },
] as const;

interface ExplodedEarbudsStageProps {
  themeMode: ResolvedThemeMode;
  compact?: boolean;
  heroEmbedded?: boolean;
  onReserveEarbudsPro?: () => void;
  studioUrl?: string;
  onEnterStudio?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function ExplodedEarbudsStage({
  themeMode,
  compact = false,
  heroEmbedded = false,
  onReserveEarbudsPro,
  studioUrl,
  onEnterStudio,
}: ExplodedEarbudsStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chimeCtxRef = useRef<AudioContext | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrubSec, setScrubSec] = useState(0.9);
  const [durationSec, setDurationSec] = useState(DEFAULT_DURATION_SEC);
  const [audioChimeEnabled, setAudioChimeEnabled] = useState(false);

  const isDay = themeMode === 'daylight';
  const prevIsDayRef = useRef(isDay);
  const scrubSecRef = useRef(scrubSec);
  const isPlayingRef = useRef(isPlaying);
  scrubSecRef.current = scrubSec;
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    if (prevIsDayRef.current === isDay) return;
    prevIsDayRef.current = isDay;
    const v = videoRef.current;
    if (!v) return;
    const savedTime = Number.isFinite(v.currentTime) && v.currentTime > 0 ? v.currentTime : scrubSecRef.current;
    const shouldResume = !v.paused || isPlayingRef.current;
    const restore = () => {
      try {
        v.currentTime = savedTime;
      } catch {
        // Ignore seek before metadata ready
      }
      if (shouldResume) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };
    v.addEventListener('loadedmetadata', restore, { once: true });
    v.load();
    return () => v.removeEventListener('loadedmetadata', restore);
  }, [isDay]);

  const posterSrc = isDay
    ? '/brand/hardware/earbuds-pro-exploded-3d-day.png'
    : '/brand/hardware/earbuds-pro-exploded-3d.png';
  const webmSrc = isDay
    ? '/brand/hardware/earbuds-pro-3d-assembly-day.webm'
    : '/brand/hardware/earbuds-pro-3d-assembly.webm';
  const mp4Src = isDay
    ? '/brand/hardware/earbuds-pro-3d-assembly-day.mp4'
    : '/brand/hardware/earbuds-pro-3d-assembly.mp4';

  const chapter = EXPLODED_CHAPTERS[activeIdx] ?? EXPLODED_CHAPTERS[0];
  const ActiveIcon = CHAPTER_ICONS[chapter.index] ?? Layers;

  useEffect(() => {
    return () => {
      try {
        void chimeCtxRef.current?.close()?.catch(() => {});
      } catch {
        // ignore close failure
      }
    };
  }, []);

  const ensureRunningChimeContext = useCallback(async (): Promise<AudioContext | null> => {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      if (!chimeCtxRef.current || chimeCtxRef.current.state === 'closed') {
        chimeCtxRef.current = new Ctx();
      }
      const ctx = chimeCtxRef.current;
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
      return ctx.state === 'running' ? ctx : null;
    } catch {
      return null;
    }
  }, []);

  const playPrecisionChime = useCallback(
    async (chapIndex: number, isLockSnap = false) => {
      if (!audioChimeEnabled) return;
      const ctx = await ensureRunningChimeContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const baseFreq = isLockSnap ? 528 : 396 + chapIndex * 44;
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        sub.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.14);
        sub.frequency.setValueAtTime(baseFreq * 0.5, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

        osc.connect(gain);
        sub.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.26);
        sub.stop(now + 0.26);
      } catch {
        // ignore WebAudio schedule issue
      }
    },
    [audioChimeEnabled, ensureRunningChimeContext]
  );

  // Sync play/pause & timeline smoothly ONLY when video is playing
  const syncTimelineFromVideo = useCallback((vid: HTMLVideoElement) => {
    const dur =
      Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : DEFAULT_DURATION_SEC;
    setDurationSec((prev) => (Math.abs(prev - dur) > 0.05 ? dur : prev));
    const t = Math.min(dur, Math.max(0, vid.currentTime % dur));
    const quantized = Math.round(t * 20) / 20;
    setScrubSec((prev) => (Math.abs(prev - quantized) >= 0.04 ? quantized : prev));
    const scale = dur / DEFAULT_DURATION_SEC;
    const normT = Math.min(DEFAULT_DURATION_SEC - 0.001, quantized / scale);
    const match = EXPLODED_CHAPTERS.findIndex(
      (c) => normT >= c.rangeStartSec && normT < c.rangeEndSec
    );
    if (match !== -1) {
      setActiveIdx((prev) => (prev === match ? prev : match));
    }
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !isPlaying) return undefined;

    let rafId = 0;
    const tick = () => {
      const currentVid = videoRef.current;
      if (currentVid && !currentVid.paused) {
        syncTimelineFromVideo(currentVid);
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, compact, syncTimelineFromVideo]);

  const handleSelectChapter = (idx: number) => {
    const target = EXPLODED_CHAPTERS[idx];
    if (!target) return;
    const vid = videoRef.current;
    const dur =
      vid && Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : durationSec;
    const scaledSeek = Math.min(dur - 0.05, Math.max(0, (target.seekSec / DEFAULT_DURATION_SEC) * dur));
    setActiveIdx(idx);
    setScrubSec(Math.round(scaledSeek * 20) / 20);
    if (vid) {
      try {
        vid.pause();
        vid.currentTime = scaledSeek;
      } catch {
        // ignore seek before metadata
      }
    }
    setIsPlaying(false);
    void playPrecisionChime(idx, Boolean(target.isLock));
  };

  const handleScrubChange = (valSec: number) => {
    const clamped = Math.max(0, Math.min(durationSec - 0.05, valSec));
    setScrubSec(clamped);
    const normT = Math.min(
      DEFAULT_DURATION_SEC - 0.001,
      (clamped / durationSec) * DEFAULT_DURATION_SEC
    );
    const match = EXPLODED_CHAPTERS.findIndex(
      (c) => normT >= c.rangeStartSec && normT < c.rangeEndSec
    );
    if (match !== -1) {
      setActiveIdx(match);
    }
    const vid = videoRef.current;
    if (vid) {
      try {
        vid.pause();
        vid.currentTime = clamped;
      } catch {
        // ignore
      }
    }
    setIsPlaying(false);
  };

  const handleTogglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (!vid.paused) {
      vid.pause();
      return;
    }
    try {
      await vid.play();
    } catch {
      setIsPlaying(false);
    }
  };

  const toggleSoundFx = async () => {
    if (audioChimeEnabled) {
      setAudioChimeEnabled(false);
      try {
        await chimeCtxRef.current?.suspend();
      } catch {
        // ignore
      }
      return;
    }
    const ctx = await ensureRunningChimeContext();
    if (!ctx) {
      setAudioChimeEnabled(false);
      return;
    }
    setAudioChimeEnabled(true);
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch {
      // ignore
    }
  };

  const normScrubSec = (scrubSec / durationSec) * DEFAULT_DURATION_SEC;
  const assemblyPct = useMemo(() => {
    if (normScrubSec < 10.0) return 0;
    return Math.min(100, Math.round(((normScrubSec - 10.0) / 1.45) * 100));
  }, [normScrubSec]);

  // True 45-degree geometric CAD elbow inside 1200x675 coordinate space
  const activeAnchorX = isDay ? chapter.dayAnchorX : chapter.anchorX;
  const activeAnchorY = isDay ? chapter.dayAnchorY : chapter.anchorY;
  const dy = Math.max(40, activeAnchorY - chapter.elbowY);
  const elbowX =
    chapter.align === 'right'
      ? Math.min(960, activeAnchorX + dy)
      : Math.max(240, activeAnchorX - dy);
  const hudEndX =
    chapter.align === 'right' ? Math.min(1060, elbowX + 110) : Math.max(140, elbowX - 110);
  const emeraldStroke = isDay ? '#047857' : '#34D399';
  const cyanStroke = isDay ? '#0284C7' : '#38BDF8';
  const emeraldDot = isDay ? '#059669' : '#6EE7B7';
  const cyanDot = isDay ? '#0369A1' : '#7DD3FC';
  const strokeColor = chapter.accent === 'cyan' ? cyanStroke : emeraldStroke;
  const showLeader = normScrubSec < 10.6;

  // Compact preview mode inside SoundSystemsModal.tsx
  if (compact) {
    return (
      <div
        data-testid="exploded-earbuds-compact"
        className={`space-y-3 rounded-2xl border p-3.5 ${
          isDay ? 'border-emerald-700/30 bg-white shadow-sm' : 'border-emerald-400/35 bg-[#0B0C0E]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex min-w-0 items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#34D399]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">3D Exploded Hardware Assembly · Inspection</span>
          </div>
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#131518] px-3 py-1.5 text-[11px] font-semibold text-[#F3F1EC] hover:border-white/30"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause 3D' : 'Play 3D'}</span>
          </button>
        </div>

        {/* Dedicated 16:9 relative box containing ONLY video + aligned SVG + top HUD */}
        <div
          className={`exploded-cinema-viewport relative aspect-[16/9] overflow-hidden rounded-xl border ${
            isDay ? 'border-slate-300/80' : 'border-white/15'
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterSrc}
            onLoadedMetadata={(e) => syncTimelineFromVideo(e.currentTarget)}
            onSeeked={(e) => syncTimelineFromVideo(e.currentTarget)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full object-cover block"
          >
            <source src={webmSrc} type="video/webm" />
            <source src={mp4Src} type="video/mp4" />
          </video>

          <svg
            viewBox="0 0 1200 675"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {showLeader && (
              <>
                <circle
                  cx={activeAnchorX}
                  cy={activeAnchorY}
                  r="14"
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  strokeOpacity="0.88"
                />
                <circle cx={activeAnchorX} cy={activeAnchorY} r="5" fill={strokeColor} />
                <polyline
                  points={`${activeAnchorX},${activeAnchorY} ${elbowX},${chapter.elbowY} ${hudEndX},${chapter.elbowY}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
          </svg>

          <div className="exploded-hud-card pointer-events-none absolute left-2.5 top-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 backdrop-blur-md">
            <span className="ehud-accent min-w-0 font-mono-tech text-[10px] font-bold uppercase tracking-wider truncate">
              {chapter.partTag}
            </span>
            <span className="ehud-title text-[10.5px] font-semibold">
              {chapter.wowHeadline}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXPLODED_CHAPTERS.map((item) => {
            const active = activeIdx === item.index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectChapter(item.index)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1.5 font-mono-tech text-[10.5px] font-semibold transition ${
                  active
                    ? 'border-emerald-400/70 bg-[#16231E] text-[#34D399]'
                    : 'border-white/10 bg-[#121417] text-[#D4D4CE] hover:border-white/25 hover:text-[#F3F1EC]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-white/10 bg-[#121417] p-3 text-xs space-y-1.5">
          <div className="font-semibold text-[#F3F1EC]">{chapter.wowHeadline}</div>
          <div className="text-[11px] font-semibold text-[#34D399]">{chapter.humanTakeaway}</div>
          <p className="text-[11px] leading-relaxed text-[#D4D4CE]">{chapter.innerWorkExplanation}</p>
          <p className="text-[10.5px] leading-relaxed text-[#A3A39E]">
            General wellness audio &amp; hardware for adults 18+. Not intended to diagnose, treat,
            cure, mitigate, or prevent any disease or condition.
          </p>
        </div>
      </div>
    );
  }

  // Full-Width Main-Page Stage (heroEmbedded inside Section 1 or standalone section)
  const theaterBlock = (
    <div
      className={`overflow-hidden rounded-2xl sm:rounded-3xl border shadow-2xl ${
        isDay ? 'border-slate-300/85 bg-white shadow-slate-900/10' : 'border-white/15 bg-[#0B0C0E]'
      }`}
    >
        {/* Strict 16:9 Positioning Wrapper so SVG 1200x675 aligns 1:1 with video frames */}
        <div className="exploded-cinema-viewport relative aspect-[16/9]">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterSrc}
            onLoadedMetadata={(e) => syncTimelineFromVideo(e.currentTarget)}
            onSeeked={(e) => syncTimelineFromVideo(e.currentTarget)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full object-cover block"
            aria-label="3D Exploded-to-Assembled animation of NootropicFM Earbuds Pro components uniting magnetically"
          >
            <source src={webmSrc} type="video/webm" />
            <source src={mp4Src} type="video/mp4" />
          </video>

          {/* 60fps Non-Interactive CAD Leader-Line & Reticle Overlay aligned strictly to 16:9 box */}
          <svg
            viewBox="0 0 1200 675"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id="nfmLaserGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {normScrubSec < 10.4 &&
              EXPLODED_CHAPTERS.slice(0, 5).map((item) => {
                const isActive = item.index === activeIdx;
                const itemAnchorX = isDay ? item.dayAnchorX : item.anchorX;
                const itemAnchorY = isDay ? item.dayAnchorY : item.anchorY;
                return (
                  <g key={item.id}>
                    <circle
                      cx={itemAnchorX}
                      cy={itemAnchorY}
                      r={isActive ? 17 : 9}
                      fill="none"
                      stroke={item.accent === 'cyan' ? cyanStroke : emeraldStroke}
                      strokeOpacity={isActive ? (isDay ? 0.96 : 0.92) : (isDay ? 0.48 : 0.35)}
                      strokeWidth={isActive ? (isDay ? 2.4 : 2.2) : 1.3}
                      strokeDasharray={isActive ? 'none' : '3 3'}
                    />
                    <circle
                      cx={itemAnchorX}
                      cy={itemAnchorY}
                      r={isActive ? 5.5 : 3.2}
                      fill={item.accent === 'cyan' ? cyanDot : emeraldDot}
                      fillOpacity={isActive ? 1 : (isDay ? 0.75 : 0.6)}
                    />
                  </g>
                );
              })}

            {showLeader && (
              <g filter={isDay ? undefined : 'url(#nfmLaserGlow)'}>
                <polyline
                  points={`${activeAnchorX},${activeAnchorY} ${elbowX},${chapter.elbowY} ${hudEndX},${chapter.elbowY}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isDay ? '2.5' : '2.2'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={hudEndX} cy={chapter.elbowY} r="4.5" fill={strokeColor} />
              </g>
            )}
          </svg>

          {/* Top Floating HUD Telemetry Readout inside Pitch-Obsidian Safe Zone */}
          <div className="pointer-events-none absolute inset-x-3 top-2 sm:inset-x-5 sm:top-4 flex flex-wrap items-center justify-between gap-2">
            <div className="exploded-hud-card inline-flex max-w-full items-center gap-2.5 rounded-xl border px-3 py-1.5 backdrop-blur-md">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  chapter.accent === 'cyan' ? 'bg-sky-400' : 'bg-emerald-400'
                }`}
              />
              <div className="min-w-0">
                <div
                  className={`${
                    chapter.accent === 'cyan' ? 'ehud-cyan' : 'ehud-accent'
                  } font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] truncate`}
                >
                  {chapter.svgLabel}
                </div>
                <div className="ehud-body hidden sm:block text-[11px] font-medium truncate">
                  {chapter.svgSubline}
                </div>
              </div>
            </div>

            <div className="exploded-hud-card hidden md:inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono-tech text-[10px] font-semibold backdrop-blur-md">
              <span className="ehud-title">
                {assemblyPct === 100
                  ? 'READY TO WEAR · 100%'
                  : 'TAP ANY PART BELOW TO EXPLORE'}
              </span>
            </div>
          </div>
        </div>

        {/* Dedicated Scrubber Bar OUTSIDE 16:9 SVG Box (0 pointer collision, synced percentage) */}
        <div
          className={`exploded-cinema-viewport border-t px-4 py-3 sm:px-6 ${
            isDay ? 'border-slate-300/80' : 'border-white/10'
          }`}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech">
              <span className="ehud-accent font-bold uppercase tracking-wider">Inside View (6 Layers)</span>
              <span className="ehud-body">↔</span>
              <span className="ehud-title font-bold uppercase tracking-wider">
                Snapped Together ({assemblyPct}%)
              </span>
            </div>

            <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5">
              <input
                type="range"
                min={0}
                max={Number((durationSec - 0.05).toFixed(2))}
                step={0.05}
                value={Math.min(scrubSec, durationSec - 0.05)}
                onChange={(e) => handleScrubChange(Number(e.target.value))}
                aria-label="3D Assembly Progress"
                className="min-h-[28px] w-full sm:max-w-xs md:max-w-sm cursor-pointer accent-emerald-400"
              />
              {heroEmbedded && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleTogglePlay()}
                    data-testid="exploded-play-toggle"
                    className="exploded-hud-card ehud-title inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90"
                  >
                    {isPlaying ? <Pause className="h-3 w-3 shrink-0" /> : <Play className="h-3 w-3 shrink-0" />}
                    <span>{isPlaying ? 'Pause 3D' : 'Play 3D'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleSoundFx()}
                    aria-pressed={audioChimeEnabled}
                    className="exploded-hud-card ehud-title inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90"
                    title="Enable gentle WebAudio harmonic clicks when selecting hardware layers"
                  >
                    {audioChimeEnabled ? (
                      <Volume2 className="h-3 w-3 shrink-0" />
                    ) : (
                      <VolumeX className="h-3 w-3 shrink-0" />
                    )}
                    <span>{audioChimeEnabled ? 'Chime On' : 'Chime'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dedicated Theme-Aware Part Inspector Deck */}
        <div
          className={`border-t p-4 sm:p-6 space-y-5 ${
            isDay
              ? 'border-slate-200 bg-white text-[#0F172A]'
              : 'border-white/10 bg-[#101216] text-[#F3F1EC]'
          }`}
        >
          {/* 6 Interactive Part Pills (>= 44px touch targets) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {EXPLODED_CHAPTERS.map((item) => {
              const active = activeIdx === item.index;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`exploded-part-pill-${item.index}`}
                  onClick={() => handleSelectChapter(item.index)}
                  aria-pressed={active}
                  className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? isDay
                        ? 'border-emerald-700/60 bg-[#E6F7F0] text-[#065F46] shadow-sm ring-1 ring-emerald-700/20'
                        : 'border-emerald-400/70 bg-[#16231E] text-[#F3F1EC]'
                      : isDay
                        ? 'border-slate-200 bg-[#F8FAFC] text-[#1E293B] hover:border-slate-300'
                        : 'border-white/10 bg-[#14161A] text-[#D4D4CE] hover:border-white/25'
                  }`}
                >
                  <div
                    className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                      active
                        ? isDay
                          ? 'text-[#065F46]'
                          : 'text-[#34D399]'
                        : isDay
                          ? 'text-[#334155]'
                          : 'text-[#34D399]'
                    }`}
                  >
                    {item.shortLabel}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] font-semibold line-clamp-1 ${
                      isDay ? 'text-[#0F172A]' : active ? 'text-[#F3F1EC]' : 'text-[#D4D4CE]'
                    }`}
                  >
                    {item.pillSubtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Component WOW Effect Explanation Card */}
          <div
            data-testid="exploded-active-callout"
            className="rounded-2xl border border-white/12 bg-[#0B0C0E] p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#34D399]">
                  <ActiveIcon className="h-3 w-3 shrink-0" />
                  <span>{chapter.partTag}</span>
                </span>
                <span className="rounded-md border border-white/12 bg-[#131518] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#D4D4CE]">
                  {chapter.exclusiveProofPill}
                </span>
              </div>

              <h3 className="font-display text-xl font-bold tracking-tight text-[#F3F1EC] sm:text-2xl">
                {chapter.wowHeadline}
              </h3>

              <p className="text-xs font-semibold text-[#34D399] sm:text-sm">
                {chapter.humanTakeaway}
              </p>

              <p className="text-xs leading-relaxed text-[#D4D4CE] sm:text-sm">
                {chapter.innerWorkExplanation}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onReserveEarbudsPro && (
                <button
                  type="button"
                  onClick={onReserveEarbudsPro}
                  className="btn-aurora inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>Reserve Earbuds Pro ($249)</span>
                </button>
              )}
              {studioUrl && (
                <a
                  href={studioUrl}
                  onClick={onEnterStudio}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#131518] px-4 py-2.5 text-xs font-semibold text-[#F3F1EC] transition hover:border-white/30"
                >
                  <span>Test Studio Free Today</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* 3-Column Exclusive Loop Comparison Bar */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                ORDINARY &quot;BLIND&quot; EARBUDS VS. LIVE BODY-READING SOUND
              </div>
              <span className={`text-[11px] ${isDay ? 'text-[#334155]' : 'text-[#A3A39E]'}`}>
                Try the AI sound free in your browser today · Add Earbuds Pro for automatic body-reading tuning
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {COMPARISON_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    tier.highlight
                      ? isDay
                        ? 'border-emerald-700/55 bg-[#E6F7F0] shadow-sm ring-1 ring-emerald-700/20'
                        : 'border-emerald-400/60 bg-[#121D19]'
                      : isDay
                        ? 'border-slate-200 bg-[#F8FAFC]'
                        : 'border-white/10 bg-[#0B0C0E]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                        isDay
                          ? tier.highlight
                            ? 'text-[#065F46]'
                            : 'text-[#334155]'
                          : 'text-[#34D399]'
                      }`}
                    >
                      {tier.badge}
                    </span>
                    {tier.highlight ? (
                      <Radio
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                        }`}
                      />
                    ) : tier.id === 'generic' ? (
                      <X
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isDay ? 'text-[#475569]' : 'text-[#A3A39E]'
                        }`}
                      />
                    ) : null}
                  </div>
                  <div
                    className={`font-display text-sm font-bold ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F3F1EC]'
                    }`}
                  >
                    {tier.label}
                  </div>
                  <div
                    className={`text-xs font-semibold ${
                      isDay ? 'text-[#1E293B]' : 'text-[#D4D4CE]'
                    }`}
                  >
                    {tier.headline}
                  </div>
                  <ul
                    className={`space-y-1.5 text-[11px] leading-relaxed ${
                      isDay ? 'text-[#334155]' : 'text-[#A3A39E]'
                    }`}
                  >
                    {tier.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            tier.highlight
                              ? isDay
                                ? 'text-[#065F46]'
                                : 'text-[#34D399]'
                              : isDay
                                ? 'text-[#475569]'
                                : 'text-[#8E8E88]'
                          }`}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <p
            className={`flex items-start gap-2 text-[11px] leading-relaxed ${
              isDay ? 'text-[#334155]' : 'text-[#A3A39E]'
            }`}
          >
            <ShieldCheck
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            />
            <span>
              General cognitive wellness audio &amp; adaptive acoustic hardware for adults 18+. Not a
              medical device and not intended to diagnose, treat, cure, mitigate, or prevent any
              disease or condition.
            </span>
          </p>
        </div>
      </div>
  );

  if (heroEmbedded) {
    return (
      <div id="earbuds-3d" data-testid="exploded-earbuds-stage" className="scroll-mt-28 space-y-4">
        {theaterBlock}
      </div>
    );
  }

  return (
    <section
      id="earbuds-3d"
      data-testid="exploded-earbuds-stage"
      className="glass-stage scroll-mt-28 rounded-3xl p-5 sm:p-8 lg:p-10 space-y-6"
    >
      {/* Standalone Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#34D399]">
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span>NootropicFM Earbuds Pro · $249 · Live Body-Reading Hardware</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F1EC] sm:text-4xl lg:leading-[1.08]">
            Earbuds That Feel Your State.{' '}
            <span className="text-aurora">And Tune Your Mind, Live.</span>
          </h2>
          <p className="text-sm leading-relaxed text-[#D4D4CE] sm:text-base">
            Six tiny precision layers snap into one cordless{' '}
            <strong className="text-[#F3F1EC]">Orbital Ring</strong>. Tap any floating piece below
            or drag the slider to see how Earbuds Pro sense your pulse &amp; tension inside your ear
            and steer the sound in real time via{' '}
            <code className="font-mono-tech text-[#34D399]">NootropicFM Earbuds Pro</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            data-testid="exploded-play-toggle"
            className="btn-aurora inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
            <span>{isPlaying ? 'Pause Assembly' : 'Play 3D Assembly'}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleSoundFx()}
            aria-pressed={audioChimeEnabled}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
              audioChimeEnabled
                ? 'border-emerald-400/60 bg-emerald-500/15 text-[#34D399]'
                : 'border-white/15 bg-[#131518] text-[#D4D4CE] hover:border-white/30 hover:text-[#F3F1EC]'
            }`}
            title="Enable gentle WebAudio harmonic clicks when selecting hardware layers"
          >
            {audioChimeEnabled ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{audioChimeEnabled ? 'Chime On' : 'Chime Muted'}</span>
          </button>
        </div>
      </div>

      {theaterBlock}
    </section>
  );
}

export default ExplodedEarbudsStage;
