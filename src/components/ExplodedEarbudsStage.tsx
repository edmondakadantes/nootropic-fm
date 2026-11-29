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
  Plus,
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
  assembledAnchorX?: number;
  assembledAnchorY?: number;
  dayAssembledAnchorX?: number;
  dayAssembledAnchorY?: number;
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
    elbowY: 148,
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
    elbowY: 148,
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
    elbowY: 148,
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
    elbowY: 148,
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
    elbowY: 148,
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
    anchorX: 1033,
    anchorY: 334,
    dayAnchorX: 1061,
    dayAnchorY: 337,
    assembledAnchorX: 406,
    assembledAnchorY: 321,
    dayAssembledAnchorX: 431,
    dayAssembledAnchorY: 339,
    elbowY: 148,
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

function BiometricCoherenceWave({
  coherence,
  isDay,
  prefersReducedMotion,
  activeLabel,
}: {
  coherence: number;
  isDay: boolean;
  prefersReducedMotion: boolean;
  activeLabel: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coherenceRef = useRef(coherence);
  coherenceRef.current = coherence;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let phase = 0;
    let rafId = 0;

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(180, Math.floor(rect.width));
      const h = Math.max(36, Math.floor(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      const c = Math.max(0, Math.min(1, coherenceRef.current));
      const tension = 1 - c;
      const midY = h * 0.5;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle center calibration hairline
      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.10)' : 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(midY) + 0.5);
      ctx.lineTo(w, Math.round(midY) + 0.5);
      ctx.stroke();

      // Secondary erratic pulse input trace (fades as assembly locks in)
      if (tension > 0.04) {
        ctx.beginPath();
        const steps = 110;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = t * w;
          const erratic =
            (Math.sin(t * 28 - phase * 1.9) * 0.55 +
              Math.sin(t * 53 + phase * 2.7) * 0.32 +
              Math.cos(t * 89 - phase * 3.1) * 0.22) *
            tension;
          const y = midY + erratic * (h * 0.34);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDay
          ? `rgba(3, 105, 161, ${0.28 + tension * 0.42})`
          : `rgba(56, 189, 248, ${0.28 + tension * 0.48})`;
        ctx.lineWidth = 1.35;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Primary Live Pulse -> Calm Coherence Wave trace
      ctx.beginPath();
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = t * w;
        const calmSine = Math.sin(t * Math.PI * (4.5 - c * 1.5) - phase * (1.35 - c * 0.45));
        const residualRipple =
          (Math.sin(t * 37 + phase * 2.4) * 0.45 + Math.cos(t * 61 - phase * 3.1) * 0.28) *
          tension *
          0.75;
        const amp = (0.24 + c * 0.14) * h;
        const y = midY - (calmSine * (0.45 + c * 0.55) + residualRipple) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isDay ? '#047857' : '#34D399';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      if (!prefersReducedMotion) {
        phase += 0.045;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    const onResize = () => {
      if (prefersReducedMotion) renderFrame();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isDay, prefersReducedMotion, coherence]);

  const statusLabel =
    coherence < 0.35 ? 'SENSING TENSION' : coherence < 0.85 ? 'LOCKING PHASE' : 'CALM COHERENCE';

  return (
    <div
      data-testid="biometric-coherence-hud"
      className={`apple-glass-bar rounded-2xl px-3.5 py-2.5 sm:px-4 ${
        isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
      }`}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex h-2 w-2 rounded-full ${
              isDay ? 'bg-[#047857]' : 'bg-[#34D399]'
            }`}
          />
          <span
            className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            Live Pulse → Calm Coherence Wave
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
              isDay
                ? 'border-slate-900/12 bg-white text-[#334155]'
                : 'border-white/14 bg-[#0D131D] text-[#CBD5E1]'
            }`}
          >
            DEMO SIGNAL · {statusLabel}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <canvas
            ref={canvasRef}
            className="block h-9 w-full"
            aria-label="Live Pulse to Calm Coherence Wave acoustic visualization"
          />
        </div>

        <div
          className={`flex items-center justify-between gap-3 shrink-0 font-mono-tech text-[10px] font-semibold ${
            isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
          }`}
        >
          <span className="truncate max-w-[170px]">{activeLabel}</span>
          <span className={isDay ? 'text-[#065F46] font-bold' : 'text-[#34D399] font-bold'}>
            {Math.round(coherence * 100)}% COHERENCE
          </span>
        </div>
      </div>
    </div>
  );
}

export function ExplodedEarbudsStage({
  themeMode,
  compact = false,
  heroEmbedded = false,
  onReserveEarbudsPro,
  studioUrl,
  onEnterStudio,
}: ExplodedEarbudsStageProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const cinemaViewportRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chimeCtxRef = useRef<AudioContext | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [freeScrubActive, setFreeScrubActive] = useState(false);
  const [scrubSec, setScrubSec] = useState(0.9);
  const [durationSec, setDurationSec] = useState(DEFAULT_DURATION_SEC);
  const [audioChimeEnabled, setAudioChimeEnabled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const isDay = themeMode === 'daylight';
  const prevIsDayRef = useRef(isDay);
  const scrubSecRef = useRef(scrubSec);
  const durationSecRef = useRef(durationSec);
  const isPlayingRef = useRef(isPlaying);
  const manualOverrideRef = useRef<{ active: boolean; scrollY: number }>({
    active: false,
    scrollY: 0,
  });
  const scrollTargetSecRef = useRef(0.9);
  const scrollCurrentSecRef = useRef(0.9);
  const scrollRafRef = useRef(0);
  const scrollLastTsRef = useRef(0);
  const initialMetadataSeekDoneRef = useRef(false);
  const pendingSeekSecRef = useRef<number | null>(null);
  const themeResumeRef = useRef<{ time: number; playing: boolean } | null>(null);

  scrubSecRef.current = scrubSec;
  durationSecRef.current = durationSec;
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPrefersReducedMotion(mql.matches);
    syncMotion();
    mql.addEventListener('change', syncMotion);
    return () => mql.removeEventListener('change', syncMotion);
  }, []);

  useEffect(() => {
    if (prevIsDayRef.current === isDay) return;
    prevIsDayRef.current = isDay;
    pendingSeekSecRef.current = null;
    themeResumeRef.current = {
      time: scrubSecRef.current,
      playing: isPlayingRef.current,
    };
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
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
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

  const applyTimeToState = useCallback((tSec: number, dur: number) => {
    const quantized = Math.round(tSec * 20) / 20;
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

  const handleLoadedMetadata = useCallback(
    (vid: HTMLVideoElement) => {
      const dur =
        Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : DEFAULT_DURATION_SEC;
      setDurationSec((prev) => (Math.abs(prev - dur) > 0.05 ? dur : prev));
      if (themeResumeRef.current) {
        const resume = themeResumeRef.current;
        themeResumeRef.current = null;
        const clamped = Math.min(dur - 0.04, Math.max(0, resume.time));
        try {
          vid.currentTime = clamped;
        } catch {
          // ignore
        }
        if (resume.playing) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
        initialMetadataSeekDoneRef.current = true;
        return;
      }
      if (pendingSeekSecRef.current !== null && vid.paused) {
        const queued = Math.min(dur - 0.04, Math.max(0, pendingSeekSecRef.current));
        pendingSeekSecRef.current = null;
        try {
          vid.currentTime = queued;
        } catch {
          // ignore
        }
        initialMetadataSeekDoneRef.current = true;
        return;
      }
      if (!initialMetadataSeekDoneRef.current && !manualOverrideRef.current.active && vid.paused) {
        initialMetadataSeekDoneRef.current = true;
        const desiredSec =
          scrollTargetSecRef.current > 0
            ? Math.min(dur - 0.05, Math.max(0, scrollTargetSecRef.current))
            : Math.min(dur - 0.05, Math.max(0, (0.9 / DEFAULT_DURATION_SEC) * dur));
        if (Math.abs(vid.currentTime - desiredSec) > 0.05) {
          try {
            vid.currentTime = desiredSec;
          } catch {
            // ignore
          }
        }
        scrollCurrentSecRef.current = desiredSec;
        scrollTargetSecRef.current = desiredSec;
        applyTimeToState(desiredSec, dur);
      }
    },
    [applyTimeToState]
  );

  // Sync play/pause & timeline smoothly ONLY when video is playing or after user seek
  const syncTimelineFromVideo = useCallback(
    (vid: HTMLVideoElement) => {
      const dur =
        Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : DEFAULT_DURATION_SEC;
      setDurationSec((prev) => (Math.abs(prev - dur) > 0.05 ? dur : prev));
      const t = Math.min(dur, Math.max(0, vid.currentTime % dur));
      scrollCurrentSecRef.current = t;
      applyTimeToState(t, dur);
    },
    [applyTimeToState]
  );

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

  const seekVideoSafely = useCallback((vid: HTMLVideoElement, targetSec: number, force = false) => {
    const dur =
      Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : durationSecRef.current;
    const clamped = Math.max(0, Math.min(dur - 0.04, targetSec));
    if (vid.readyState < 1) {
      pendingSeekSecRef.current = clamped;
      return;
    }
    if (vid.seeking && !force) {
      pendingSeekSecRef.current = clamped;
      return;
    }
    pendingSeekSecRef.current = null;
    if (Math.abs(vid.currentTime - clamped) > 0.015) {
      try {
        vid.currentTime = clamped;
      } catch {
        pendingSeekSecRef.current = clamped;
      }
    }
  }, []);

  const handleVideoSeeked = useCallback(
    (vid: HTMLVideoElement) => {
      if (isPlayingRef.current) {
        syncTimelineFromVideo(vid);
        return;
      }
      const queued = pendingSeekSecRef.current;
      if (queued !== null && Math.abs(vid.currentTime - queued) > 0.025) {
        pendingSeekSecRef.current = null;
        try {
          vid.currentTime = queued;
        } catch {
          // ignore
        }
      }
    },
    [syncTimelineFromVideo]
  );

  // 60fps Scroll-Linked Damped 3D Scrubbing (disabled on compact, playing, manual override, or reduced-motion)
  useEffect(() => {
    if (compact || prefersReducedMotion || typeof window === 'undefined') return undefined;

    const tickDampedScrub = (now: number) => {
      scrollRafRef.current = 0;
      const vid = videoRef.current;
      if (!vid || isPlayingRef.current || manualOverrideRef.current.active) {
        scrollLastTsRef.current = 0;
        return;
      }

      const prevTs = scrollLastTsRef.current || now;
      scrollLastTsRef.current = now;
      const dtSec = Math.min(0.1, Math.max(0.008, (now - prevTs) / 1000));
      const alpha = 1 - Math.exp(-14 * dtSec);

      const dur = durationSecRef.current;
      const target = scrollTargetSecRef.current;
      const current = scrollCurrentSecRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.015) {
        scrollCurrentSecRef.current = target;
        scrollLastTsRef.current = 0;
        if (vid.paused) {
          seekVideoSafely(vid, target);
        }
        applyTimeToState(target, dur);
        return;
      }

      const next = current + diff * alpha;
      scrollCurrentSecRef.current = next;
      if (vid.paused) {
        seekVideoSafely(vid, next);
      }
      applyTimeToState(next, dur);
      scrollRafRef.current = window.requestAnimationFrame(tickDampedScrub);
    };

    const handleScroll = () => {
      const vp = cinemaViewportRef.current ?? stageContainerRef.current;
      const vid = videoRef.current;
      if (!vp || !vid) return;

      // Never fight active Play 3D playback
      if (isPlayingRef.current) return;

      // Release manual chapter/slider lock only once user scrolls meaningfully (>140px)
      if (manualOverrideRef.current.active) {
        if (Math.abs(window.scrollY - manualOverrideRef.current.scrollY) < 140) {
          return;
        }
        manualOverrideRef.current.active = false;
        setFreeScrubActive(false);
      }

      const vh = window.innerHeight || 900;
      const runway = runwayRef.current;
      let progress = 0;

      if (window.innerWidth >= 1024 && runway && runway.offsetHeight > vh + 120) {
        // Desktop Sticky Scroll-Pinned Runway (~250vh)
        const runwayRect = runway.getBoundingClientRect();
        const stickyEl = runway.firstElementChild as HTMLElement | null;
        const stickyH = stickyEl ? stickyEl.offsetHeight : vh * 0.8;
        const topPin = window.innerWidth >= 1280 ? 114 : 144;
        const scrollable = Math.max(240, runwayRect.height - stickyH - 40);
        const traveled = Math.max(0, Math.min(scrollable, topPin - runwayRect.top));
        progress = traveled / scrollable;
      } else {
        // Mobile / Tablet unpinned natural scroll mapping
        const rect = vp.getBoundingClientRect();
        const startTop = vh * 0.34;
        const endTop = -rect.height * 0.32;
        const totalTravel = Math.max(220, startTop - endTop);
        const scrolledInto = Math.max(0, Math.min(totalTravel, startTop - rect.top));
        progress = scrolledInto / totalTravel;
      }

      const dur = durationSecRef.current;
      const startSec = (0.9 / DEFAULT_DURATION_SEC) * dur;
      const endSec = (11.65 / DEFAULT_DURATION_SEC) * dur;
      scrollTargetSecRef.current = startSec + progress * (endSec - startSec);

      if (!scrollRafRef.current) {
        scrollRafRef.current = window.requestAnimationFrame(tickDampedScrub);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }
    };
  }, [compact, prefersReducedMotion, applyTimeToState, seekVideoSafely]);

  const handleSelectChapter = (idx: number) => {
    const target = EXPLODED_CHAPTERS[idx];
    if (!target) return;
    initialMetadataSeekDoneRef.current = true;
    if (typeof window !== 'undefined') {
      manualOverrideRef.current = { active: true, scrollY: window.scrollY };
    }
    setFreeScrubActive(true);
    const vid = videoRef.current;
    const dur =
      vid && Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : durationSec;
    const scaledSeek = Math.min(
      dur - 0.05,
      Math.max(0, (target.seekSec / DEFAULT_DURATION_SEC) * dur)
    );
    scrollCurrentSecRef.current = scaledSeek;
    scrollTargetSecRef.current = scaledSeek;
    setActiveIdx(idx);
    setScrubSec(Math.round(scaledSeek * 20) / 20);
    if (vid) {
      vid.pause();
      seekVideoSafely(vid, scaledSeek, true);
    }
    setIsPlaying(false);
    void playPrecisionChime(idx, Boolean(target.isLock));
  };

  const handleScrubChange = (valSec: number) => {
    initialMetadataSeekDoneRef.current = true;
    if (typeof window !== 'undefined') {
      manualOverrideRef.current = { active: true, scrollY: window.scrollY };
    }
    setFreeScrubActive(true);
    const clamped = Math.max(0, Math.min(durationSec - 0.05, valSec));
    scrollCurrentSecRef.current = clamped;
    scrollTargetSecRef.current = clamped;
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
      vid.pause();
      seekVideoSafely(vid, clamped, true);
    }
    setIsPlaying(false);
  };

  const handleToggleFreeScrub = () => {
    if (freeScrubActive) {
      manualOverrideRef.current = { active: false, scrollY: typeof window !== 'undefined' ? window.scrollY : 0 };
      setFreeScrubActive(false);
    } else {
      manualOverrideRef.current = { active: true, scrollY: typeof window !== 'undefined' ? window.scrollY : 0 };
      setFreeScrubActive(true);
      const vid = videoRef.current;
      if (vid && !vid.paused) {
        vid.pause();
      }
      setIsPlaying(false);
    }
  };

  const handleTogglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    initialMetadataSeekDoneRef.current = true;
    if (typeof window !== 'undefined') {
      manualOverrideRef.current = { active: true, scrollY: window.scrollY };
    }
    setFreeScrubActive(true);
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
  const isAssembledView = normScrubSec >= 10.15;
  const coherence = Math.max(0, Math.min(1, (normScrubSec - 0.9) / (11.65 - 0.9)));
  const assemblyPct = useMemo(() => {
    if (normScrubSec < 10.0) return 0;
    return Math.min(100, Math.round(((normScrubSec - 10.0) / 1.45) * 100));
  }, [normScrubSec]);

  const activeAnchorX =
    isAssembledView && chapter.isLock
      ? isDay
        ? (chapter.dayAssembledAnchorX ?? chapter.dayAnchorX)
        : (chapter.assembledAnchorX ?? chapter.anchorX)
      : isDay
        ? chapter.dayAnchorX
        : chapter.anchorX;
  const activeAnchorY =
    isAssembledView && chapter.isLock
      ? isDay
        ? (chapter.dayAssembledAnchorY ?? chapter.dayAnchorY)
        : (chapter.assembledAnchorY ?? chapter.anchorY)
      : isDay
        ? chapter.dayAnchorY
        : chapter.anchorY;
  const emeraldStroke = isDay ? '#047857' : '#34D399';
  const cyanStroke = isDay ? '#0369A1' : '#38BDF8';
  const emeraldDot = isDay ? '#047857' : '#6EE7B7';
  const cyanDot = isDay ? '#0369A1' : '#7DD3FC';
  const strokeColor = chapter.accent === 'cyan' ? cyanStroke : emeraldStroke;

  // Compact preview mode inside SoundSystemsModal.tsx
  if (compact) {
    return (
      <div
        data-testid="exploded-earbuds-compact"
        className={`space-y-3 rounded-2xl border p-3.5 ${
          isDay
            ? 'border-slate-900/10 bg-[#F5F5F7] text-[#0F172A]'
            : 'border-white/12 bg-[#0B1017] text-[#F5F5F7]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className={`inline-flex min-w-0 items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">3D Exploded Hardware Assembly · Inspection</span>
          </div>
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              isDay
                ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/30'
                : 'border-white/15 bg-[#131924] text-[#F5F5F7] hover:border-white/30'
            }`}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause 3D' : 'Play 3D'}</span>
          </button>
        </div>

        {/* Dedicated 16:9 relative box containing ONLY video + aligned SVG + top HUD */}
        <div
          className={`exploded-cinema-viewport relative aspect-[16/9] overflow-hidden rounded-xl ${
            isDay ? 'border border-slate-900/10' : 'border border-white/12'
          }`}
        >
          <video
            key={isDay ? 'day' : 'night'}
            ref={videoRef}
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterSrc}
            onLoadedMetadata={(e) => handleLoadedMetadata(e.currentTarget)}
            onSeeked={(e) => handleVideoSeeked(e.currentTarget)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="block h-full w-full object-cover"
          >
            <source src={mp4Src} type="video/mp4" />
            <source src={webmSrc} type="video/webm" />
          </video>

          <svg
            viewBox="0 0 1200 675"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx={activeAnchorX}
              cy={activeAnchorY}
              r="18"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeOpacity="0.92"
            />
            <circle cx={activeAnchorX} cy={activeAnchorY} r="5" fill={strokeColor} />
          </svg>

          <div className="exploded-hud-card pointer-events-none absolute left-2.5 top-2.5 right-2.5 flex items-center justify-between gap-2 rounded-full border px-3 py-1 backdrop-blur-md">
            <span className="ehud-accent min-w-0 font-mono-tech text-[10px] font-bold uppercase tracking-wider truncate">
              {chapter.partTag}
            </span>
            <span className="ehud-title hidden sm:inline shrink-0 text-[10.5px] font-semibold">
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
                className={`min-h-[36px] rounded-full border px-3 py-1 font-mono-tech text-[10.5px] font-semibold transition ${
                  active
                    ? isDay
                      ? 'border-emerald-700/45 bg-[#E6F7F0] text-[#065F46]'
                      : 'border-emerald-400/70 bg-[#16231E] text-[#34D399]'
                    : isDay
                      ? 'border-slate-900/12 bg-white text-[#1E293B] hover:border-slate-900/25'
                      : 'border-white/12 bg-[#121822] text-[#D4D4CE] hover:border-white/25 hover:text-white'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div
          className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
            isDay
              ? 'border-slate-900/10 bg-white text-[#0F172A]'
              : 'border-white/10 bg-[#101620] text-[#F5F5F7]'
          }`}
        >
          <div className={`font-semibold ${isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'}`}>
            {chapter.wowHeadline}
          </div>
          <div className={`text-[11px] font-semibold ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
            {chapter.humanTakeaway}
          </div>
          <p className={`text-[11px] leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
            {chapter.innerWorkExplanation}
          </p>
          <p className={`text-[10.5px] leading-relaxed ${isDay ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
            General wellness audio &amp; hardware for adults 18+. Not intended to diagnose, treat,
            cure, mitigate, or prevent any disease or condition.
          </p>
        </div>
      </div>
    );
  }

  // Full-Bleed Seamless Apple Keynote 3D Hardware Theater (Desktop Scroll-Pinned Runway >= 1024px)
  const theaterBlock = (
    <div ref={stageContainerRef} className="space-y-5">
      <div ref={runwayRef} className="lg:relative lg:min-h-[250vh]">
        <div className="space-y-2.5 lg:sticky lg:top-[144px] xl:top-[114px] lg:z-10">
          {/* Full-Bleed 16:9 Seamless Video Stage (Zero Box-in-Box Borders; 1:1 1200x675 Coordinate Lock) */}
          <div
            ref={cinemaViewportRef}
            className="exploded-cinema-viewport relative mx-auto aspect-[16/9] w-full lg:max-w-[min(100%,calc((100vh-388px)*16/9))] xl:max-w-[min(100%,calc((100vh-356px)*16/9))] overflow-hidden rounded-2xl sm:rounded-3xl"
          >
            <video
              key={isDay ? 'day' : 'night'}
              ref={videoRef}
              muted
              loop
              playsInline
              preload="auto"
              poster={posterSrc}
              onLoadedMetadata={(e) => handleLoadedMetadata(e.currentTarget)}
              onSeeked={(e) => handleVideoSeeked(e.currentTarget)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="block h-full w-full object-cover"
              aria-label="3D Exploded-to-Assembled animation of NootropicFM Earbuds Pro components uniting magnetically"
            >
              <source src={mp4Src} type="video/mp4" />
              <source src={webmSrc} type="video/webm" />
            </video>

            {/* 60fps Non-Interactive Optical Target Ring Overlay aligned 1:1 with 1200x675 video frames */}
            <svg
              viewBox="0 0 1200 675"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {!isAssembledView &&
                EXPLODED_CHAPTERS.map((item) => {
                  const isActive = item.index === activeIdx;
                  const itemAnchorX = isDay ? item.dayAnchorX : item.anchorX;
                  const itemAnchorY = isDay ? item.dayAnchorY : item.anchorY;
                  return (
                    <g key={item.id}>
                      <circle
                        cx={itemAnchorX}
                        cy={itemAnchorY}
                        r={isActive ? 22 : 12}
                        fill="none"
                        stroke={item.accent === 'cyan' ? cyanStroke : emeraldStroke}
                        strokeOpacity={isActive ? (isDay ? 0.92 : 0.9) : isDay ? 0.28 : 0.24}
                        strokeWidth={isActive ? 2.2 : 1.2}
                        strokeDasharray={isActive ? 'none' : '3 3'}
                      />
                      <circle
                        cx={itemAnchorX}
                        cy={itemAnchorY}
                        r={isActive ? 4.5 : 2.4}
                        fill={item.accent === 'cyan' ? cyanDot : emeraldDot}
                        fillOpacity={isActive ? 1 : 0.45}
                      />
                    </g>
                  );
                })}
              {isAssembledView && (
                <circle
                  cx={activeAnchorX}
                  cy={activeAnchorY}
                  r={24}
                  fill="none"
                  stroke={strokeColor}
                  strokeOpacity={0.9}
                  strokeWidth={2.2}
                />
              )}
            </svg>

            {/* Interactive Apple Optical '+' Hotspots directly over the 6 hardware parts (>= 36-44px hit targets) */}
            <div className="absolute inset-0 z-10 pointer-events-none">
              {EXPLODED_CHAPTERS.map((item) => {
                const visibleInCurrentState = !isAssembledView || Boolean(item.isLock);
                const rawX =
                  isAssembledView && item.isLock
                    ? isDay
                      ? (item.dayAssembledAnchorX ?? item.dayAnchorX)
                      : (item.assembledAnchorX ?? item.anchorX)
                    : isDay
                      ? item.dayAnchorX
                      : item.anchorX;
                const rawY =
                  isAssembledView && item.isLock
                    ? isDay
                      ? (item.dayAssembledAnchorY ?? item.dayAnchorY)
                      : (item.assembledAnchorY ?? item.anchorY)
                    : isDay
                      ? item.dayAnchorY
                      : item.anchorY;
                const leftPct = (rawX / 1200) * 100;
                const topPct = (rawY / 675) * 100;
                const active = activeIdx === item.index;

                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`exploded-hotspot-${item.index}`}
                    onClick={() => handleSelectChapter(item.index)}
                    aria-label={`Inspect ${item.shortLabel}: ${item.pillSubtitle}`}
                    aria-pressed={active}
                    aria-hidden={!visibleInCurrentState}
                    tabIndex={visibleInCurrentState ? 0 : -1}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      visibleInCurrentState
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                    }`}
                  >
                    {!active && !prefersReducedMotion && visibleInCurrentState && (
                      <span
                        aria-hidden="true"
                        className={`apple-hotspot-pulse absolute h-6 w-6 sm:h-7 sm:w-7 rounded-full border ${
                          isDay ? 'border-emerald-700/50' : 'border-emerald-400/55'
                        }`}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`relative flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition-all duration-200 group-hover:scale-110 ${
                        active
                          ? 'apple-hotspot-node-active scale-110'
                          : isDay
                            ? 'border-slate-900/20 bg-white/95 text-[#0F172A] group-hover:border-[#047857]'
                            : 'border-white/30 bg-[#0B111A]/90 text-white group-hover:border-[#34D399]'
                      }`}
                    >
                      <Plus
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          active ? 'rotate-45' : ''
                        }`}
                      />
                    </span>
                    <span
                      className={`pointer-events-none absolute left-1/2 top-full mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono-tech text-[9.5px] font-bold shadow-sm transition-opacity md:inline-flex ${
                        active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      } ${
                        isDay
                          ? 'border-slate-900/12 bg-white/95 text-[#0F172A]'
                          : 'border-white/15 bg-[#090E15]/95 text-[#F5F5F7]'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Minimal Floating Apple HUD Readouts inside Safe Zone */}
            <div className="pointer-events-none absolute inset-x-3 top-2.5 sm:inset-x-5 sm:top-4 z-20 flex flex-wrap items-center justify-between gap-2">
              <div className="exploded-hud-card inline-flex max-w-full items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-xl">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    chapter.accent === 'cyan'
                      ? isDay
                        ? 'bg-[#0369A1]'
                        : 'bg-sky-400'
                      : isDay
                        ? 'bg-[#047857]'
                        : 'bg-emerald-400'
                  }`}
                />
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className={`${
                      chapter.accent === 'cyan' ? 'ehud-cyan' : 'ehud-accent'
                    } font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] truncate`}
                  >
                    {chapter.svgLabel}
                  </span>
                  <span className="ehud-body hidden lg:inline text-[11px] font-medium truncate">
                    · {chapter.svgSubline}
                  </span>
                </div>
              </div>

              <div className="exploded-hud-card hidden md:inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold backdrop-blur-xl">
                <span className="ehud-title">
                  {assemblyPct === 100
                    ? 'MAGNETICALLY ASSEMBLED · 100%'
                    : freeScrubActive
                      ? 'FREE SCRUB · TAP + OR SLIDE'
                      : 'SCROLL-PINNED · TAP + TO INSPECT'}
                </span>
              </div>
            </div>
          </div>

          {/* Live Pulse -> Calm Coherence Wave Biometric & Acoustic Telemetry HUD */}
          <BiometricCoherenceWave
            coherence={coherence}
            isDay={isDay}
            prefersReducedMotion={prefersReducedMotion}
            activeLabel={chapter.shortLabel}
          />

          {/* Sleek Apple Scrubber & Playback Control Bar */}
          <div className="apple-glass-bar rounded-2xl px-4 py-2.5 sm:px-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-tech">
                <span className={`whitespace-nowrap font-bold uppercase tracking-wider ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                  Inside View (6 Layers)
                </span>
                <span className={`whitespace-nowrap font-bold uppercase tracking-wider ${isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'}`}>
                  <span className={isDay ? 'text-[#475569] mr-1.5' : 'text-[#94A3B8] mr-1.5'}>↔</span>
                  Snapped Together ({assemblyPct}%)
                </span>
              </div>

              <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
                <input
                  type="range"
                  min={0}
                  max={Number((durationSec - 0.05).toFixed(2))}
                  step={0.05}
                  value={Math.min(scrubSec, durationSec - 0.05)}
                  onChange={(e) => handleScrubChange(Number(e.target.value))}
                  aria-label="3D Assembly Progress"
                  className="min-h-[28px] w-full sm:max-w-[220px] md:max-w-xs cursor-pointer accent-emerald-400"
                />
                {heroEmbedded && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleFreeScrub}
                      aria-pressed={freeScrubActive}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        freeScrubActive
                          ? isDay
                            ? 'border-emerald-700/40 bg-[#E6F7F0] text-[#065F46]'
                            : 'border-emerald-400/55 bg-emerald-500/15 text-[#34D399]'
                          : isDay
                            ? 'border-slate-900/15 bg-white text-[#0F172A] shadow-xs hover:border-slate-900/35'
                            : 'border-white/15 bg-[#121822] text-[#F5F5F7] hover:border-white/35'
                      }`}
                    >
                      <span>{freeScrubActive ? 'Sync Scroll' : 'Free Scrub'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePlay()}
                      data-testid="exploded-play-toggle"
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                        isDay
                          ? 'border-slate-900/15 bg-white text-[#0F172A] shadow-xs hover:border-slate-900/35'
                          : 'border-white/15 bg-[#121822] text-[#F5F5F7] hover:border-white/35'
                      }`}
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
                      <span>{isPlaying ? 'Pause 3D' : 'Play 3D'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleSoundFx()}
                      aria-pressed={audioChimeEnabled}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        audioChimeEnabled
                          ? isDay
                            ? 'border-emerald-700/40 bg-[#E6F7F0] text-[#065F46]'
                            : 'border-emerald-400/55 bg-emerald-500/15 text-[#34D399]'
                          : isDay
                            ? 'border-slate-900/15 bg-white text-[#334155] hover:border-slate-900/35 hover:text-[#0F172A]'
                            : 'border-white/15 bg-[#121822] text-[#CBD5E1] hover:border-white/35 hover:text-white'
                      }`}
                      title="Enable gentle WebAudio harmonic clicks when selecting hardware layers"
                    >
                      {audioChimeEnabled ? (
                        <Volume2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{audioChimeEnabled ? 'Chime On' : 'Chime'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 6 Interactive Part Pills inside the pinned theater so desktop scroll reveals & allows clicking all 6 layers */}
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
                  className={`min-h-[48px] rounded-2xl border px-3 py-2 text-left transition ${
                    active
                      ? isDay
                        ? 'border-emerald-700/50 bg-[#E6F7F0] text-[#065F46] shadow-xs ring-1 ring-emerald-700/15'
                        : 'border-emerald-400/65 bg-[#10231C] text-[#F5F5F7]'
                      : isDay
                        ? 'border-slate-900/10 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/25 hover:bg-[#ECEEEF]'
                        : 'border-white/10 bg-[#0D121A] text-[#CBD5E1] hover:border-white/25 hover:text-white'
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
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {item.pillSubtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Human Explanation Bento & Comparison Grid right beneath the sticky runway */}
      <div className="space-y-4">

        {/* Active Component Apple Bento Callout */}
        <div
          data-testid="exploded-active-callout"
          className="apple-bento-card rounded-3xl p-5 sm:p-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                  isDay
                    ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                    : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
                }`}
              >
                <ActiveIcon className="h-3 w-3 shrink-0" />
                <span>{chapter.partTag}</span>
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                  isDay
                    ? 'border-slate-900/12 bg-white text-[#334155]'
                    : 'border-white/12 bg-[#141B26] text-[#CBD5E1]'
                }`}
              >
                {chapter.exclusiveProofPill}
              </span>
            </div>

            <h3
              className={`font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl ${
                isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
              }`}
            >
              {chapter.wowHeadline}
            </h3>

            <p className={`text-xs font-semibold sm:text-sm ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
              {chapter.humanTakeaway}
            </p>

            <p className={`text-xs leading-relaxed sm:text-sm ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
              {chapter.innerWorkExplanation}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onReserveEarbudsPro && (
              <button
                type="button"
                onClick={onReserveEarbudsPro}
                className="btn-aurora inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>Reserve Earbuds Pro ($249)</span>
              </button>
            )}
            {studioUrl && (
              <a
                href={studioUrl}
                onClick={onEnterStudio}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                    : 'border-white/15 bg-[#141B26] text-[#F5F5F7] hover:border-white/35'
                }`}
              >
                <span>Test Studio Free Today</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* 3-Column Exclusive Loop Comparison Bento */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              ORDINARY &quot;BLIND&quot; EARBUDS VS. LIVE BODY-READING SOUND
            </div>
            <span className={`text-xs ${isDay ? 'text-[#334155]' : 'text-[#94A3B8]'}`}>
              Try the AI sound free in your browser today · Add Earbuds Pro for automatic body-reading tuning
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {COMPARISON_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-5 space-y-3 ${
                  tier.highlight ? 'apple-bento-card-featured' : 'apple-bento-card'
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
                        isDay ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    />
                  ) : null}
                </div>
                <div
                  className={`font-display text-base font-bold tracking-tight ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  {tier.label}
                </div>
                <div
                  className={`text-xs font-semibold leading-snug ${
                    isDay ? 'text-[#1E293B]' : 'text-[#E2E8F0]'
                  }`}
                >
                  {tier.headline}
                </div>
                <ul
                  className={`space-y-1.5 text-xs leading-relaxed ${
                    isDay ? 'text-[#334155]' : 'text-[#94A3B8]'
                  }`}
                >
                  {tier.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          tier.highlight
                            ? isDay
                              ? 'text-[#065F46]'
                              : 'text-[#34D399]'
                            : isDay
                              ? 'text-[#475569]'
                              : 'text-[#94A3B8]'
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
            isDay ? 'text-[#475569]' : 'text-[#94A3B8]'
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
      <div id="earbuds-3d" data-testid="exploded-earbuds-stage" className="scroll-mt-36 xl:scroll-mt-32">
        {theaterBlock}
      </div>
    );
  }

  return (
    <section
      id="earbuds-3d"
      data-testid="exploded-earbuds-stage"
      className="scroll-mt-36 xl:scroll-mt-32 space-y-6 py-4"
    >
      {/* Standalone Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <div
            className={`inline-flex items-center gap-2 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span>NootropicFM Earbuds Pro · $249 · Live Body-Reading Hardware</span>
          </div>
          <h2
            className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl lg:leading-[1.06] ${
              isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
            }`}
          >
            Earbuds That Feel Your State.{' '}
            <span className="text-aurora">And Tune Your Mind, Live.</span>
          </h2>
          <p className={`text-sm leading-relaxed sm:text-base ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
            Six tiny precision layers snap into one cordless{' '}
            <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>Orbital Ring</strong>. Tap
            any floating piece below or drag the slider to see how Earbuds Pro sense your pulse &amp;
            tension inside your ear and steer the sound in real time via{' '}
            <code className={`font-mono-tech ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
              NootropicFM Earbuds Pro
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            data-testid="exploded-play-toggle"
            className="btn-aurora inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
            <span>{isPlaying ? 'Pause Assembly' : 'Play 3D Assembly'}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleSoundFx()}
            aria-pressed={audioChimeEnabled}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
              audioChimeEnabled
                ? isDay
                  ? 'border-emerald-700/45 bg-[#E6F7F0] text-[#065F46]'
                  : 'border-emerald-400/60 bg-emerald-500/15 text-[#34D399]'
                : isDay
                  ? 'border-slate-900/15 bg-white text-[#334155] hover:border-slate-900/35 hover:text-[#0F172A]'
                  : 'border-white/15 bg-[#121822] text-[#CBD5E1] hover:border-white/30 hover:text-white'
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
