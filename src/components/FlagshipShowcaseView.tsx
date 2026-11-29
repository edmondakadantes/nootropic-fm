import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Cpu,
  Crown,
  FlaskConical,
  Headphones,
  KeyRound,
  Layers,
  Mail,
  Moon,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Sun,
  Waves,
  Zap,
} from 'lucide-react';
import { ShowcaseMiniDemo, type ShowcaseDemoMode } from '../audio/ShowcaseMiniDemo';
import { api } from '../lib/api';
import { buildStudioUrl } from '../lib/domainRouting';
import type { ResolvedThemeMode } from '../lib/circadianTheme';
import type { TargetState, UserProfile } from '../../shared/types';
import { NeuralFingerprintSigil } from './NeuralFingerprintPass';
import type { SoundSystemProductCode } from './SoundSystemsModal';
import { ExplodedEarbudsStage } from './ExplodedEarbudsStage';

interface FlagshipShowcaseViewProps {
  profile: UserProfile | null;
  syncCode: string | null;
  themeMode: ResolvedThemeMode;
  onSetThemeMode: (mode: ResolvedThemeMode) => void;
  onOpenProModal: () => void;
  onOpenIdentityModal: () => void;
  onOpenPrivacyModal: () => void;
  onEnterStudio?: (opts?: {
    launch?: string;
    target?: TargetState;
    durationMin?: number;
    screen?: 'studylab' | 'insights';
  }) => void;
}

const DEMO_MODES: Array<{
  id: ShowcaseDemoMode;
  step: string;
  label: string;
  badge: string;
  detail: string;
}> = [
  {
    id: 'flat',
    step: '01',
    label: 'Regular "Blind" Music',
    badge: 'NO FOCUS RHYTHM',
    detail:
      'Smooth ordinary music — pleasant to hear, but static with zero focus-guiding pulse.',
  },
  {
    id: 'signature_6x40',
    step: '02',
    label: 'NootropicFM Focus Pulse',
    badge: '6×40 HZ SIGNATURE',
    detail:
      'Hear the gentle rhythmic pulse woven inside the warm chord — guiding busy thoughts into steady flow.',
  },
  {
    id: 'huggins_600',
    step: '03',
    label: '3D Earbud Seal Check',
    badge: 'LEFT / RIGHT TEST',
    detail:
      'Hear a soft chime floating inside gentle rain? Your earbuds have a clean 3D seal ready for full sessions.',
  },
];

const HARDWARE_DROPS: Array<{
  code: SoundSystemProductCode;
  series: string;
  name: string;
  price: string;
  subPrice: string;
  statusBadge: string;
  image: string;
  imageAlt: string;
  specs: string[];
  acousticRationale: string;
}> = [
  {
    code: 'earbuds_pro_hrv',
    series: 'FLAGSHIP CORDLESS · READS YOUR STATE LIVE',
    name: 'NootropicFM Earbuds Pro',
    price: '$249',
    subPrice: '100% Cordless · Includes 1 Yr AI Studio Pro',
    statusBadge: 'Flagship Wireless · In-Ear Pulse AI',
    image: '/brand/hardware/earbuds-pro-hrv.png',
    imageAlt:
      'NootropicFM Earbuds Pro cordless CNC Orbital Phase-Ring earbuds showing inner optical PPG HRV sensor window and aluminum charging case branded nootropic.fm',
    specs: [
      'Reads your heartbeat rhythm & tension shifts right inside your ear — zero watch needed',
      'Pure lossless wireless (24-bit/48 kHz + LC3) keeps subtle focus pulses 100% intact',
      'Dual speakers per ear separate rich bass from crystal-clear focus rhythms',
    ],
    acousticRationale:
      'The only cordless earbuds built from the inside out to feel your calm/stress response and steer your sound live.',
  },
  {
    code: 'sound_system_01',
    series: 'DESK & BEDSIDE · NOTHING IN YOUR EARS',
    name: 'NootropicFM Sound System 01',
    price: '$549',
    subPrice: 'Smart Desk & Sleep Beam Instrument',
    statusBadge: 'Ear-Free 3D Sound · Auto Circadian Light',
    image: '/brand/hardware/sound-system-01.png',
    imageAlt:
      'NootropicFM Sound System 01 bead-blasted dark anodized aluminum desktop nearfield crosstalk-canceled speaker with rotary CNC dial and nootropic.fm logo',
    specs: [
      'Precision 4-speaker wave array beams separate Left & Right sound cleanly to your ears',
      'Tracks head position & calm breathing gently from your desk or nightstand',
      'Shifts light from crisp morning sky tones to warm evening amber automatically',
    ],
    acousticRationale:
      'Creates a personal Left/Right 3D sound bubble right at your desk or bedside with zero earbuds required.',
  },
  {
    code: 'earbuds_01_usb_c',
    series: 'STUDIO WIRED EDITION · PLUG & PLAY USB-C',
    name: 'NootropicFM Earbuds 01 (Wired USB-C)',
    price: '$129',
    subPrice: '$119 Pre-Order · Zero Battery Aging',
    statusBadge: 'Pure Wired Studio Monitor',
    image: '/brand/hardware/earbuds-01-hero.png',
    imageAlt:
      'NootropicFM Earbuds 01 matte obsidian CNC Orbital Phase-Ring in-ear monitors with braided cable and 24-bit 48 kHz USB-C DAC monolith engraved with nootropic.fm logo',
    specs: [
      'Two studio drivers per ear keep heavy bass separate from clean focus rhythms',
      'Built-in 24-bit/48 kHz USB-C audio chip plugs straight into any laptop or phone',
      'Zero batteries to charge or wear out, plus noise-blocking memory-foam tips',
    ],
    acousticRationale:
      'Built for purists who want zero wireless compression and zero battery charging during marathon desk sessions.',
  },
];

const OUTCOME_LAUNCHERS: Array<{
  target: TargetState;
  label: string;
  hzTag: string;
  durationMin: number;
  desc: string;
}> = [
  {
    target: 'deep_flow',
    label: 'Deep Flow',
    hzTag: '6×40 Hz CFC',
    durationMin: 45,
    desc: 'Uninterrupted coding, writing, and complex problem solving.',
  },
  {
    target: 'alert_focus',
    label: 'Sharp Focus',
    hzTag: '16 Hz Beta LR4',
    durationMin: 25,
    desc: 'Sustained reading and attention without harsh drones.',
  },
  {
    target: 'energy_lift',
    label: 'Energy Lift',
    hzTag: '18 Hz Drive',
    durationMin: 20,
    desc: 'Clear afternoon mental fog with bright harmonic drive.',
  },
  {
    target: 'calm_reset',
    label: 'Calm Reset',
    hzTag: '0.10 Hz HRV',
    durationMin: 15,
    desc: 'Slow baroreflex paced breathing tide to drop nervous tension.',
  },
  {
    target: 'sleep_winddown',
    label: 'Sleep Wind-Down',
    hzTag: '6 Hz Theta',
    durationMin: 30,
    desc: 'Gentle evening decompression with nocturnal >3.2 kHz silk filter.',
  },
];

export function FlagshipShowcaseView({
  profile,
  syncCode,
  themeMode,
  onSetThemeMode,
  onOpenProModal,
  onOpenIdentityModal,
  onOpenPrivacyModal,
  onEnterStudio,
}: FlagshipShowcaseViewProps) {
  const [heroView, setHeroView] = useState<'3d' | 'photo' | 'xray'>('3d');
  const [demoMode, setDemoMode] = useState<ShowcaseDemoMode>('signature_6x40');
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoSecLeft, setDemoSecLeft] = useState(30);
  const [demoError, setDemoError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] =
    useState<SoundSystemProductCode>('earbuds_pro_hrv');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistBusy, setWaitlistBusy] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [reservedQueue, setReservedQueue] = useState<number | null>(null);

  const [showProductDock, setShowProductDock] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeDockSection, setActiveDockSection] = useState<
    'overview' | 'earbuds-3d' | 'demo' | 'hardware' | 'investors'
  >('overview');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const demoRef = useRef<ShowcaseMiniDemo | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cymaticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.45 });
  const isDay = themeMode === 'daylight';

  useEffect(() => {
    return () => {
      demoRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let raf = 0;
    const updateScrollDock = () => {
      raf = 0;
      const y = window.scrollY || 0;
      setShowProductDock(y > 110);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));

      const invEl = document.getElementById('investors');
      const hwEl = document.getElementById('hardware');
      const demoEl = document.getElementById('demo');
      const earbudsEl = document.getElementById('earbuds-3d');
      const pivot = window.innerHeight * 0.36;
      if (invEl && invEl.getBoundingClientRect().top <= pivot) {
        setActiveDockSection('investors');
      } else if (hwEl && hwEl.getBoundingClientRect().top <= pivot) {
        setActiveDockSection('hardware');
      } else if (demoEl && demoEl.getBoundingClientRect().top <= pivot) {
        setActiveDockSection('demo');
      } else if (earbudsEl && earbudsEl.getBoundingClientRect().top <= pivot) {
        setActiveDockSection('earbuds-3d');
      } else {
        setActiveDockSection('overview');
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScrollDock);
    };
    updateScrollDock();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // 60fps Interactive Cymatic / Harmonic Field behind Monumental Hero (auto-freezes on reduced motion)
  useEffect(() => {
    const canvas = cymaticCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let phase = 0;
    let rafId = 0;

    const renderCymatics = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(180, Math.floor(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w * (0.5 + (pointerPosRef.current.x - 0.5) * 0.14);
      const cy = h * (0.48 + (pointerPosRef.current.y - 0.5) * 0.12);
      const maxR = Math.min(w * 0.46, h * 0.92);

      const ringCount = 9;
      for (let i = 1; i <= ringCount; i++) {
        const norm = i / ringCount;
        const breathe = prefersReducedMotion ? 0 : Math.sin(phase * 1.15 - i * 0.55) * 4.5;
        const r = Math.max(18, norm * maxR + breathe);
        const alpha = (1 - norm * 0.65) * (isDay ? 0.11 : 0.16);

        ctx.beginPath();
        const segs = 120;
        for (let s = 0; s <= segs; s++) {
          const theta = (s / segs) * Math.PI * 2;
          const harmonic =
            (Math.sin(theta * 6 + phase * 0.7) * 2.4 +
              Math.cos(theta * 12 - phase * 1.1) * 1.1) *
            norm;
          const rr = r + harmonic;
          const px = cx + Math.cos(theta) * rr * 1.38;
          const py = cy + Math.sin(theta) * rr * 0.74;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle =
          i % 3 === 0
            ? isDay
              ? `rgba(3, 105, 161, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`
            : isDay
              ? `rgba(4, 120, 87, ${alpha})`
              : `rgba(52, 211, 153, ${alpha})`;
        ctx.lineWidth = i % 3 === 0 ? 1.15 : 0.9;
        ctx.stroke();
      }

      // Precision crosshair calibration ticks (no yellow/amber)
      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 28, Math.round(cy) + 0.5);
      ctx.lineTo(cx + 28, Math.round(cy) + 0.5);
      ctx.moveTo(Math.round(cx) + 0.5, cy - 20);
      ctx.lineTo(Math.round(cx) + 0.5, cy + 20);
      ctx.stroke();

      ctx.restore();

      if (!prefersReducedMotion) {
        phase += 0.018;
        rafId = window.requestAnimationFrame(renderCymatics);
      }
    };

    renderCymatics();
    const onResize = () => {
      if (prefersReducedMotion) renderCymatics();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isDay, prefersReducedMotion]);

  useEffect(() => {
    if (!demoPlaying) return undefined;
    const id = window.setInterval(() => {
      setDemoSecLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [demoPlaying]);

  // 60fps Split-Wave Acoustic Stage Visualizer (Blind Baseline vs. Active 6x40 Hz / Left-Right Dichotic Seal)
  useEffect(() => {
    const canvas = scopeCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const sampleBuf = new Float32Array(new ArrayBuffer(1024 * 4));
    let phase = 0;
    let rafId = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(108, Math.floor(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = isDay ? '#FFFFFF' : '#030706';
      ctx.fillRect(0, 0, w, h);

      // Swiss telemetry calibration grid
      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.07)' : 'rgba(52, 211, 153, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 1; gx < 10; gx++) {
        const x = Math.round((gx / 10) * w) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let gy = 1; gy < 4; gy++) {
        const y = Math.round((gy / 4) * h) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const midY = h * 0.5;
      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.16)' : 'rgba(52, 211, 153, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, Math.round(midY) + 0.5);
      ctx.lineTo(w, Math.round(midY) + 0.5);
      ctx.stroke();

      const N = 240;

      // 1) Ghost Reference Trace: Ordinary "Blind" Flat Audio Baseline
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const norm = i / N;
        const x = norm * w;
        const flatWave = Math.sin(norm * Math.PI * 24 - phase * 2.0) * 0.34;
        const y = midY - flatWave * (h * 0.36);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isDay ? 'rgba(71, 85, 105, 0.34)' : 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2) Active Signal Trace (or Dual L/R Split-Phase Trace in Huggins 600 Hz Seal Check)
      const hasLive = demoPlaying && demoRef.current?.getWaveformSamples(sampleBuf);

      if (demoMode === 'huggins_600') {
        // Left Ear Reference Channel
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const norm = i / N;
          const x = norm * w;
          const valL = hasLive
            ? Math.max(-1, Math.min(1, sampleBuf[Math.min(sampleBuf.length - 1, Math.floor(norm * (sampleBuf.length - 1)))] * 2.0))
            : (Math.sin(norm * Math.PI * 34 - phase * 2.5) * 0.52 +
                Math.sin(norm * Math.PI * 56 + phase * 1.8) * 0.34) *
              (0.42 + 0.22 * Math.sin(norm * Math.PI * 16 + phase));
          const y = midY - valL * (h * 0.32);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDay ? '#0369A1' : '#38BDF8';
        ctx.lineWidth = 1.9;
        ctx.stroke();

        // Right Ear 180-deg Dichotic All-Pass Channel at 600 Hz
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const norm = i / N;
          const x = norm * w;
          const valR =
            (Math.sin(norm * Math.PI * 34 - phase * 2.5 + Math.PI * (0.4 + 0.6 * Math.sin(norm * Math.PI * 2))) *
              0.52 -
              Math.sin(norm * Math.PI * 56 + phase * 1.8) * 0.34) *
            (0.42 + 0.28 * Math.cos(norm * Math.PI * 12 - phase * 1.2));
          const y = midY - valR * (h * 0.34);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDay ? '#047857' : '#34D399';
        ctx.lineWidth = 2.1;
        ctx.stroke();
      } else {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const norm = i / N;
          const x = norm * w;
          let yVal = 0;
          if (hasLive) {
            const idx = Math.min(sampleBuf.length - 1, Math.floor(norm * (sampleBuf.length - 1)));
            yVal = Math.max(-1, Math.min(1, sampleBuf[idx] * 2.2));
          } else {
            const env =
              demoMode === 'signature_6x40'
                ? 0.48 + 0.44 * Math.sin(norm * Math.PI * 6 - phase * 0.9) + 0.14 * Math.sin(norm * Math.PI * 40 - phase * 3.1)
                : 0.42;
            const carrier = Math.sin(norm * Math.PI * 26 - phase * 2.2);
            yVal = carrier * env * 0.74;
          }
          const y = midY - yVal * (h * 0.37);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          demoMode === 'flat'
            ? isDay
              ? '#1E40AF'
              : '#93C5FD'
            : isDay
              ? '#047857'
              : '#34D399';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      ctx.restore();

      if (!prefersReducedMotion || demoPlaying) {
        phase += demoPlaying ? 0.09 : 0.03;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    const onResize = () => {
      if (prefersReducedMotion && !demoPlaying) draw();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [demoMode, demoPlaying, isDay, prefersReducedMotion]);

  const handleToggleDemo = async () => {
    setDemoError(null);
    if (!demoRef.current) {
      demoRef.current = new ShowcaseMiniDemo();
    }
    if (demoPlaying) {
      demoRef.current.stop();
      setDemoPlaying(false);
      setDemoSecLeft(30);
      return;
    }
    try {
      setDemoSecLeft(30);
      await demoRef.current.start(demoMode, {
        durationMs: 30_000,
        onAutoStop: () => {
          setDemoPlaying(false);
          setDemoSecLeft(30);
        },
      });
      setDemoPlaying(true);
    } catch (err) {
      setDemoError(err instanceof Error ? err.message : 'Unable to start browser audio.');
      setDemoPlaying(false);
    }
  };

  const handleSelectDemoMode = (next: ShowcaseDemoMode) => {
    setDemoMode(next);
    if (demoPlaying && demoRef.current) {
      demoRef.current.setMode(next);
    }
  };

  const handleStudioNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    opts?: {
      launch?: string;
      target?: TargetState;
      durationMin?: number;
      screen?: 'studylab' | 'insights';
    }
  ) => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
    const isLocalOrWorkers =
      hostname !== 'nootropic.fm' && hostname !== 'www.nootropic.fm';
    if (isLocalOrWorkers && onEnterStudio) {
      e.preventDefault();
      onEnterStudio(opts);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistError(null);
    const cleanEmail = waitlistEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setWaitlistError('Please enter a valid email address for Founding Batch priority access.');
      return;
    }
    setWaitlistBusy(true);
    try {
      const res = await api.joinHardwareWaitlist({
        email: cleanEmail,
        productCode: selectedProduct,
        profileId: profile?.id,
      });
      setReservedQueue(res.queueNumber);
    } catch (err) {
      setWaitlistError(err instanceof Error ? err.message : 'Unable to join waitlist right now.');
    } finally {
      setWaitlistBusy(false);
    }
  };

  const scrollToWaitlistWithProduct = (code: SoundSystemProductCode) => {
    setSelectedProduct(code);
    setReservedQueue(null);
    const el = document.getElementById('waitlist') ?? document.getElementById('waitlist-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const studioRootUrl = buildStudioUrl();

  return (
    <div className="apple-showcase-canvas relative z-10 min-h-dvh flex flex-col">
      {/* Apple-Style Translucent Global Navigation Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-2xl ${
          isDay
            ? 'border-slate-900/[0.08] bg-white/90 text-[#0F172A]'
            : 'border-white/[0.08] bg-[#05080C]/88 text-[#F5F5F7]'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-4 md:px-6 sm:py-3">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex shrink-0 items-center gap-2 text-left sm:gap-2.5"
            title="nootropic.fm · Hardware & Psychoacoustic Architecture"
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border sm:h-9 sm:w-9 ${
                isDay
                  ? 'border-slate-900/12 bg-[#F5F5F7] text-[#047857]'
                  : 'border-white/15 bg-[#0F1520] text-[#34D399]'
              }`}
            >
              <Radio className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </div>
            <div className="whitespace-nowrap">
              <div
                className={`font-display text-sm font-bold tracking-tight leading-none sm:text-base ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                nootropic<span className={isDay ? 'text-[#047857]' : 'text-[#34D399]'}>.fm</span>
              </div>
              <div
                className={`mt-0.5 text-[9px] font-mono-tech uppercase tracking-[0.14em] sm:text-[10px] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                AI to Tune Your Mind
              </div>
            </div>
          </button>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Showcase Sections">
            {[
              { href: '#hardware', label: 'Earbuds' },
              { href: '#demo', label: '30s Proof' },
              { href: '/science/', label: 'Science' },
              { href: '/compare/', label: 'Compare' },
              { href: '#pricing', label: 'Pricing' },
              { href: '/investors/', label: 'Investors' },
              { href: '/contact/', label: 'Contact' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isDay
                    ? 'text-[#334155] hover:bg-[#F5F5F7] hover:text-[#0F172A]'
                    : 'text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 md:gap-2">
            <div
              role="group"
              aria-label="Display Mode"
              className={`inline-flex shrink-0 items-center rounded-full border p-0.5 text-[11px] font-semibold ${
                isDay
                  ? 'border-slate-900/12 bg-[#F5F5F7]'
                  : 'border-white/12 bg-[#0F1520]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSetThemeMode('daylight')}
                aria-pressed={themeMode === 'daylight'}
                aria-label="Daylight Mode"
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 md:px-2.5 transition ${
                  themeMode === 'daylight'
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Day</span>
              </button>
              <button
                type="button"
                onClick={() => onSetThemeMode('night')}
                aria-pressed={themeMode === 'night'}
                aria-label="Night Mode"
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 md:px-2.5 transition ${
                  themeMode === 'night'
                    ? 'bg-emerald-500/20 text-[#34D399]'
                    : isDay
                      ? 'text-[#334155] hover:text-[#0F172A]'
                      : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Night</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenProModal}
              className={`hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-semibold transition sm:inline-flex md:px-3 ${
                isDay
                  ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46] hover:bg-[#D5F2E6]'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399] hover:bg-emerald-500/20'
              }`}
            >
              <Crown className="h-3.5 w-3.5 shrink-0" />
              <span>{profile?.planTier === 'pro' ? 'PRO' : 'Go Pro'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenIdentityModal}
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:inline-flex md:px-3 ${
                isDay
                  ? 'border-slate-900/12 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/25'
                  : 'border-white/12 bg-[#0F1520] text-[#E2E8F0] hover:border-white/25 hover:text-white'
              }`}
              title="Sync or Restore Neural Pass"
            >
              {profile ? (
                <>
                  <NeuralFingerprintSigil seed={syncCode || profile.id} size={20} />
                  <span>{profile.displayName || 'Pass Active'}</span>
                </>
              ) : (
                <>
                  <KeyRound
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isDay ? 'text-[#047857]' : 'text-[#34D399]'
                    }`}
                  />
                  <span>Sync QR</span>
                </>
              )}
            </button>

            <a
              href={studioRootUrl}
              onClick={(e) => handleStudioNavigate(e)}
              className="btn-aurora inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold sm:gap-1.5 md:px-4"
            >
              <span>Open Studio</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Compact & Tablet Quick-Access Strip (<1280px) */}
        <nav
          className={`flex items-center gap-1.5 overflow-x-auto border-t px-3 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:hidden ${
            isDay ? 'border-slate-900/[0.06]' : 'border-white/[0.06]'
          }`}
          aria-label="Mobile Showcase Sections"
        >
          {[
            { href: '#hardware', label: 'Earbuds' },
            { href: '#demo', label: '30s Proof' },
            { href: '/science/', label: 'Science' },
            { href: '/compare/', label: 'Compare' },
            { href: '#pricing', label: 'Pricing' },
            { href: '/investors/', label: 'Investors', accent: true },
            { href: '/contact/', label: 'Contact' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                item.accent
                  ? isDay
                    ? 'border-emerald-700/30 bg-[#E6F7F0] font-semibold text-[#065F46]'
                    : 'border-emerald-400/25 bg-emerald-500/[0.08] font-semibold text-[#34D399]'
                  : isDay
                    ? 'border-slate-900/10 bg-[#F5F5F7] text-[#1E293B]'
                    : 'border-white/10 bg-[#0F1520] text-[#CBD5E1]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenProModal}
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:hidden ${
              isDay
                ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
            }`}
          >
            <Crown className="h-3 w-3 shrink-0" />
            <span>{profile?.planTier === 'pro' ? 'PRO' : 'Go Pro'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenIdentityModal}
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium sm:hidden ${
              isDay
                ? 'border-slate-900/10 bg-[#F5F5F7] text-[#1E293B]'
                : 'border-white/10 bg-[#0F1520] text-[#CBD5E1]'
            }`}
          >
            <KeyRound
              className={`h-3 w-3 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`}
            />
            <span>{profile ? 'Pass' : 'Sync QR'}</span>
          </button>
        </nav>
      </header>

      {/* Apple Vision Pro Sticky Liquid-Glass Product Dock */}
      <aside
        aria-label="Sticky Liquid-Glass Product Dock"
        className={`fixed inset-x-0 top-[92px] sm:top-[104px] xl:top-[68px] z-20 flex justify-center px-2 sm:px-4 pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showProductDock
            ? 'opacity-100 translate-y-0 visible'
            : 'opacity-0 -translate-y-3 invisible'
        }`}
      >
        <div className="vision-glass-dock pointer-events-auto relative flex max-w-[calc(100vw-0.75rem)] items-center justify-center gap-0.5 sm:gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full px-1.5 py-1 sm:px-3 sm:py-1.5">
          {[
            { id: 'overview', href: '#overview', label: 'Overview', shortLabel: 'Overview' },
            { id: 'earbuds-3d', href: '#earbuds-3d', label: '3D Inside', shortLabel: '3D' },
            { id: 'demo', href: '#demo', label: 'Hear the Shift', shortLabel: 'Shift' },
            { id: 'hardware', href: '#hardware', label: 'Lineup', shortLabel: 'Lineup' },
            { id: 'investors', href: '#investors', label: 'Master Plan', shortLabel: 'Plan' },
          ].map((item) => {
            const active = activeDockSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold transition sm:px-3 sm:py-1.5 sm:text-xs ${
                  active
                    ? isDay
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-white/14 text-white'
                    : isDay
                      ? 'text-[#334155] hover:bg-slate-900/[0.06] hover:text-[#0F172A]'
                      : 'text-[#CBD5E1] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => scrollToWaitlistWithProduct('earbuds_pro_hrv')}
            className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold transition sm:px-3.5 sm:py-1.5 sm:text-xs ${
              isDay
                ? 'bg-[#047857] text-white hover:bg-[#065F46]'
                : 'bg-[#F5F5F7] text-[#05080C] hover:bg-white'
            }`}
          >
            Reserve · $249
          </button>
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${scrollProgress})` }}
            className={`pointer-events-none absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full ${
              isDay ? 'bg-[#047857]' : 'bg-[#34D399]'
            }`}
          />
        </div>
      </aside>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-14 px-3.5 pt-2.5 pb-12 sm:space-y-24 sm:px-6 sm:pt-4">
        {/* SECTION 1: APPLE KEYNOTE ABOVE-THE-FOLD HERO + 60FPS CYMATIC FIELD + FULL-BLEED 3D STAGE */}
        <section
          id="overview"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              pointerPosRef.current = {
                x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
                y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
              };
            }
          }}
          className="relative scroll-mt-36 space-y-2.5 sm:space-y-4"
        >
          {/* 60fps Interactive Cymatic / Harmonic Phase Field */}
          <canvas
            ref={cymaticCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -top-4 -z-10 h-[280px] w-[calc(100%+2rem)] sm:h-[380px]"
          />

          {/* Row 1: Clean Typographic Eyebrow + Segmented Hardware Inspection Switcher */}
          <div className="animate-rise flex flex-wrap items-center justify-between gap-2">
            <div
              className={`inline-flex max-w-full items-center gap-1.5 font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.14em] sm:text-[10.5px] ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                ORBITAL PHASE-RING WIRELESS · READS YOUR PULSE &amp; STRESS IN-EAR
              </span>
            </div>

            <div
              role="group"
              aria-label="Earbuds Pro Inspection Mode"
              className={`inline-flex flex-wrap rounded-full border p-0.5 text-[10.5px] font-semibold sm:text-[11px] ${
                isDay
                  ? 'border-slate-900/10 bg-[#F5F5F7]'
                  : 'border-white/12 bg-[#0F1520]'
              }`}
            >
              {(
                [
                  { id: '3d', label: '3D Assembly' },
                  { id: 'photo', label: 'Studio Photo' },
                  { id: 'xray', label: 'Acoustic CAD X-Ray' },
                ] as const
              ).map((tab) => {
                const active = heroView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHeroView(tab.id)}
                    aria-pressed={active}
                    className={`rounded-full px-2.5 py-1 transition sm:px-3.5 ${
                      active
                        ? isDay
                          ? 'bg-[#0F172A] text-white shadow-xs'
                          : 'bg-[#1D2736] text-white'
                        : isDay
                          ? 'text-[#334155] hover:text-[#0F172A]'
                          : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Category Anchor Strip + Monumental Spatial Typography + 2 Primary CTAs */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="max-w-[760px] space-y-1 sm:space-y-2">
              <div
                data-testid="hero-paradigm-strip"
                className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[8.5px] font-bold uppercase tracking-[0.08em] sm:px-3 sm:py-1 sm:text-[10.5px] sm:tracking-[0.12em] ${
                  isDay
                    ? 'border-emerald-700/25 bg-[#E6F7F0] text-[#065F46]'
                    : 'border-emerald-400/30 bg-emerald-500/10 text-[#34D399]'
                }`}
              >
                <span>Text Has AI</span>
                <span aria-hidden="true">·</span>
                <span>Video Has AI</span>
                <span aria-hidden="true">·</span>
                <span>Now Your Mind Has AI</span>
              </div>
              <h1
                className={`flagship-hero-title font-display font-bold ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                AI to Tune{' '}
                <span className="text-aurora whitespace-nowrap">Your Mind.</span>
              </h1>
              <p
                className={`max-w-2xl text-[12px] leading-snug sm:text-base sm:leading-relaxed ${
                  isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                }`}
              >
                Other AIs generate words, images, or video on a screen.{' '}
                <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>NootropicFM</strong>{' '}
                reads your state live and generates exact 48 kHz sound for deep focus, calm, or flow.
                Stream it today on any headphones at{' '}
                <code className={`font-mono-tech font-semibold ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                  app.nootropic.fm
                </code>
                , or run autonomously in-ear with{' '}
                <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>Earbuds Pro</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
              <a
                href={studioRootUrl}
                onClick={(e) => handleStudioNavigate(e)}
                className="btn-aurora inline-flex min-h-[38px] sm:min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold sm:px-5 sm:py-2 sm:text-sm"
              >
                <Zap className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>Launch Audio Studio</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              </a>
              <button
                type="button"
                onClick={() => scrollToWaitlistWithProduct('earbuds_pro_hrv')}
                className={`inline-flex min-h-[38px] sm:min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:px-5 sm:py-2 sm:text-sm ${
                  isDay
                    ? 'border-slate-900/16 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/35 hover:bg-[#EAECEF]'
                    : 'border-white/18 bg-[#0F1520] text-[#F5F5F7] hover:border-white/35 hover:bg-[#172030]'
                }`}
              >
                <span className="sm:hidden">Reserve · $249</span>
                <span className="hidden sm:inline">Reserve Earbuds Pro · $249</span>
              </button>
            </div>
          </div>

          {/* Row 3: Refined Frosted Glass 3-Step Strip */}
          <div
            data-testid="hero-wow-steps"
            className={`apple-glass-bar grid grid-cols-3 rounded-2xl divide-x ${
              isDay ? 'divide-slate-900/10' : 'divide-white/10'
            }`}
          >
            {[
              {
                title: '1. They Feel Your State',
                sub: 'Reads pulse & tension inside your ear without a watch',
              },
              {
                title: '2. Sound Adapts Live',
                sub: 'Steers focus or calm modulation depth second by second',
              },
              {
                title: '3. You Feel the Shift',
                sub: 'Deep focus or steady calm arrives hands-free',
              },
            ].map((step) => (
              <div key={step.title} className="px-2.5 py-2 sm:px-4 sm:py-2.5">
                <div
                  className={`font-mono-tech text-[9.5px] font-bold leading-tight sm:text-xs ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  {step.title}
                </div>
                <div
                  className={`hidden sm:block mt-0.5 text-[11px] leading-snug ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {step.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Row 4: Full-Bleed 3D Assembly / Studio Photo / Acoustic CAD X-Ray */}
          {heroView === '3d' ? (
            <ExplodedEarbudsStage
              heroEmbedded
              themeMode={themeMode}
              onReserveEarbudsPro={() => scrollToWaitlistWithProduct('earbuds_pro_hrv')}
              studioUrl={studioRootUrl}
              onEnterStudio={(e) => handleStudioNavigate(e)}
            />
          ) : (
            <div className="space-y-5">
              <div
                className={`overflow-hidden rounded-3xl border ${
                  isDay
                    ? 'border-slate-900/10 bg-[#F5F5F7]'
                    : 'border-white/12 bg-[#090D14]'
                }`}
              >
                {heroView === 'photo' ? (
                  <div>
                    <img
                      src="/brand/hardware/earbuds-pro-hrv.png"
                      alt="NootropicFM Earbuds Pro cordless Orbital Phase-Ring wireless earbuds with in-ear optical PPG HRV sensor and aluminum case engraved with nootropic.fm"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs ${
                        isDay
                          ? 'border-slate-900/10 bg-white text-[#0F172A]'
                          : 'border-white/10 bg-[#0D121A] text-[#F5F5F7]'
                      }`}
                    >
                      <span className="font-mono-tech font-semibold">
                        Cordless Aluminum Case ·{' '}
                        <span className={isDay ? 'text-[#047857]' : 'text-[#34D399]'}>
                          nootropic.fm
                        </span>{' '}
                        Etched Ring &amp; Inner PPG Window
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                          isDay
                            ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                            : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
                        }`}
                      >
                        LC3 LOSSLESS · PPG HRV
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className={`p-4 sm:p-6 ${isDay ? 'bg-white' : 'bg-[#05080C]'}`}>
                    <svg
                      viewBox="0 0 640 330"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Acoustic CAD X-Ray Cross-Section of NootropicFM Earbuds Pro Wireless"
                    >
                        <defs>
                          <pattern id="nfmCadGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                            <path
                              d="M 32 0 L 0 0 0 32"
                              fill="none"
                              stroke="currentColor"
                              className="studio-grid-faint"
                              strokeWidth="1"
                            />
                          </pattern>
                        </defs>
                        <rect width="640" height="330" fill="url(#nfmCadGrid)" />

                        <rect
                          x="28"
                          y="138"
                          width="66"
                          height="54"
                          rx="10"
                          fill={isDay ? '#F8FAFC' : '#111827'}
                          stroke={isDay ? '#0369A1' : '#38BDF8'}
                          strokeWidth="1.8"
                        />
                        <text
                          x="61"
                          y="162"
                          textAnchor="middle"
                          fill={isDay ? '#0F172A' : '#FFFFFF'}
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          LC3 SoC
                        </text>
                        <text
                          x="61"
                          y="176"
                          textAnchor="middle"
                          fill={isDay ? '#047857' : '#6EE7B7'}
                          fontSize="8.5"
                          fontWeight="600"
                          fontFamily="monospace"
                        >
                          PPG · HRV
                        </text>
                        <line
                          x1="94"
                          y1="165"
                          x2="123"
                          y2="165"
                          stroke={isDay ? '#0369A1' : '#38BDF8'}
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />

                        <circle
                          cx="225"
                          cy="165"
                          r="102"
                          fill={isDay ? '#F1F5F9' : '#0F172A'}
                          stroke={isDay ? '#047857' : '#34D399'}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="225"
                          cy="165"
                          r="78"
                          fill={isDay ? '#FFFFFF' : '#0B111C'}
                          stroke={isDay ? '#0369A1' : '#38BDF8'}
                          strokeWidth="1.5"
                          strokeDasharray="6 4"
                        />
                        <circle cx="225" cy="165" r="61" fill="none" stroke={isDay ? '#047857' : '#34D399'} strokeOpacity="0.68" strokeWidth="1.2" />
                        <circle cx="225" cy="165" r="45" fill="none" stroke={isDay ? '#047857' : '#34D399'} strokeOpacity="0.82" strokeWidth="1.2" />
                        <circle cx="225" cy="165" r="30" fill="#047857" fillOpacity={isDay ? '0.94' : '0.45'} stroke={isDay ? '#065F46' : '#34D399'} strokeWidth="1.8" />
                        <text
                          x="225"
                          y="168"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="7.4"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          nootropic.fm
                        </text>

                        <rect
                          x="308"
                          y="132"
                          width="84"
                          height="66"
                          rx="14"
                          fill={isDay ? '#FFFFFF' : '#111827'}
                          stroke={isDay ? '#047857' : '#34D399'}
                          strokeWidth="1.8"
                        />
                        <rect
                          x="320"
                          y="141"
                          width="26"
                          height="19"
                          rx="4"
                          fill={isDay ? '#E6F7F0' : '#047857'}
                          stroke={isDay ? '#047857' : '#6EE7B7'}
                          strokeWidth="1.2"
                        />
                        <text
                          x="333"
                          y="154"
                          textAnchor="middle"
                          fill={isDay ? '#065F46' : '#FFFFFF'}
                          fontSize="8.5"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          BA
                        </text>
                        <circle
                          cx="366"
                          cy="165"
                          r="18"
                          fill={isDay ? '#E0F2FE' : '#0F172A'}
                          stroke={isDay ? '#0369A1' : '#38BDF8'}
                          strokeWidth="1.5"
                        />
                        <text
                          x="366"
                          y="168"
                          textAnchor="middle"
                          fill={isDay ? '#0369A1' : '#FFFFFF'}
                          fontSize="8.5"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          10mm
                        </text>

                        <path
                          d="M392 140 C414 134, 428 144, 428 165 C428 186, 414 196, 392 190 Z"
                          fill={isDay ? '#CBD5E1' : '#334155'}
                          stroke={isDay ? '#475569' : '#94A3B8'}
                          strokeWidth="1.5"
                        />

                        <line x1="225" y1="63" x2="275" y2="34" stroke={isDay ? '#047857' : '#34D399'} strokeWidth="1.2" />
                        <text x="282" y="38" fill={isDay ? '#0F172A' : '#F5F5F7'} fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">
                          Cordless CNC Orbital Torus + Sapphire ((•)) Core
                        </text>

                        <line x1="333" y1="141" x2="372" y2="82" stroke={isDay ? '#047857' : '#34D399'} strokeWidth="1.2" />
                        <text x="378" y="86" fill={isDay ? '#0F172A' : '#F5F5F7'} fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                          Knowles/Sonion BA: 190–4,500 Hz LR4 Lock
                        </text>

                        <line x1="366" y1="183" x2="386" y2="235" stroke={isDay ? '#0369A1' : '#38BDF8'} strokeWidth="1.2" />
                        <text x="392" y="236" fill={isDay ? '#0F172A' : '#F5F5F7'} fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                          <tspan x="392" dy="0">10 mm Beryllium DD</tspan>
                          <tspan x="392" dy="14" fill={isDay ? '#475569' : '#94A3B8'} fontSize="9.5">(&lt;190 Hz Zero V-Curve Bloat)</tspan>
                        </text>

                        <line x1="422" y1="176" x2="462" y2="176" stroke={isDay ? '#475569' : '#94A3B8'} strokeWidth="1.2" />
                        <text x="468" y="180" fill={isDay ? '#0F172A' : '#F5F5F7'} fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">
                          Sealed Chamber
                        </text>

                        <line x1="61" y1="192" x2="88" y2="275" stroke={isDay ? '#0369A1' : '#38BDF8'} strokeWidth="1.2" />
                        <text x="95" y="279" fill={isDay ? '#0F172A' : '#F5F5F7'} fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">
                          Wireless LC3 / Lossless SoC + Concha PPG HRV
                        </text>
                      </svg>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { title: 'Reads Pulse In-Ear', sub: 'No Smartwatch or Strap Needed' },
                  { title: 'Dual-Speaker Clarity', sub: 'Warm Bass + Crisp Focus Rhythm' },
                  { title: 'Zero Bluetooth Blur', sub: 'Pure 24-Bit / 48 kHz Wireless' },
                ].map((stat) => (
                  <div key={stat.title} className="apple-bento-card rounded-2xl px-4 py-3.5">
                    <div
                      className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                        isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                      }`}
                    >
                      {stat.title}
                    </div>
                    <div
                      className={`mt-1 text-xs font-medium ${
                        isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {stat.sub}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: 30-SECOND SPLIT-WAVE ACOUSTIC STAGE ("SEE & HEAR THE SHIFT") */}
        <section id="demo" className="scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 space-y-6">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isDay ? 'border-slate-900/10' : 'border-white/10'
            }`}
          >
            <div className="space-y-1.5">
              <div
                className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                <Waves className="h-3.5 w-3.5" />
                See &amp; Hear the Shift · Put Both Earbuds In
              </div>
              <h2
                className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                Hear the Difference in 30 Seconds.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleToggleDemo()}
                className="btn-aurora inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
              >
                {demoPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 shrink-0" />
                    <span>Stop Proof ({demoSecLeft}s)</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 shrink-0" />
                    <span>Play 30s In-Ear Proof</span>
                  </>
                )}
              </button>
              <a
                href={studioRootUrl}
                onClick={(e) => handleStudioNavigate(e)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/35'
                    : 'border-white/15 bg-[#0F1520] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                <span>Open Full Studio</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              {DEMO_MODES.map((m) => {
                const active = demoMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectDemoMode(m.id)}
                    aria-pressed={active}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'apple-bento-card-featured'
                        : 'swiss-bento-card'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                          isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                        }`}
                      >
                        {m.step} · {m.label}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
                          isDay
                            ? 'border-slate-900/12 bg-white text-[#334155]'
                            : 'border-white/12 bg-[#080C12] text-[#CBD5E1]'
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {m.detail}
                    </p>
                  </button>
                );
              })}
            </div>

            <div
              data-testid="split-wave-acoustic-stage"
              className="swiss-bento-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div
                  className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  Split-Wave Acoustic Stage · {DEMO_MODES.find((x) => x.id === demoMode)?.label}
                </div>
                <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[10px] font-semibold">
                  <span className={`inline-flex items-center gap-1.5 ${isDay ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
                    <span
                      aria-hidden="true"
                      className={`inline-block w-3.5 border-b-2 border-dashed ${
                        isDay ? 'border-slate-500/70' : 'border-slate-400/70'
                      }`}
                    />
                    BLIND BASELINE
                  </span>
                  {demoMode === 'huggins_600' ? (
                    <span className="inline-flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 ${isDay ? 'text-[#0369A1]' : 'text-[#38BDF8]'}`}>
                        <span aria-hidden="true" className={`inline-block h-0.5 w-3 rounded-full ${isDay ? 'bg-[#0369A1]' : 'bg-[#38BDF8]'}`} />
                        L REF
                      </span>
                      <span className={`inline-flex items-center gap-1 ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                        <span aria-hidden="true" className={`inline-block h-0.5 w-3 rounded-full ${isDay ? 'bg-[#047857]' : 'bg-[#34D399]'}`} />
                        R 180° 600 HZ
                      </span>
                    </span>
                  ) : (
                    <span className={`inline-flex items-center gap-1.5 ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                      <span
                        aria-hidden="true"
                        className={`inline-block h-0.5 w-3.5 rounded-full ${
                          demoMode === 'flat'
                            ? isDay
                              ? 'bg-[#1E40AF]'
                              : 'bg-[#93C5FD]'
                            : isDay
                              ? 'bg-[#047857]'
                              : 'bg-[#34D399]'
                        }`}
                      />
                      {demoMode === 'signature_6x40' ? '6×40 HZ PULSE' : 'FLAT CARRIER'}
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`overflow-hidden rounded-2xl border ${
                  isDay ? 'border-slate-900/10 bg-white' : 'border-white/12 bg-[#030706]'
                }`}
              >
                <canvas
                  ref={scopeCanvasRef}
                  className="block h-44 w-full sm:h-52"
                  aria-label="Split-Wave Live Acoustic Envelope Oscilloscope"
                />
                <div
                  className={`flex items-center justify-between border-t px-3 py-1.5 font-mono-tech text-[9.5px] font-semibold ${
                    isDay
                      ? 'border-slate-900/8 bg-[#F8FAFC] text-[#475569]'
                      : 'border-white/8 bg-[#060B10] text-[#94A3B8]'
                  }`}
                >
                  <span>0 ms</span>
                  <span>83 ms</span>
                  <span>166 ms · 6 Hz Cycle</span>
                  <span className={isDay ? 'text-[#065F46]' : 'text-[#34D399]'}>
                    {demoPlaying ? `LIVE AUDIO · ${demoSecLeft}s` : '48 KHZ STANDBY'}
                  </span>
                </div>
              </div>

              {demoError && (
                <p className={`mt-2 text-xs font-medium ${isDay ? 'text-rose-700' : 'text-rose-300'}`}>
                  {demoError}
                </p>
              )}

              <div
                className={`mt-4 flex flex-wrap items-center justify-between gap-2 text-xs ${
                  isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                }`}
              >
                <span>
                  Synthesized live in your browser at{' '}
                  <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>48,000 Hz</strong>.
                </span>
                <a
                  href={studioRootUrl}
                  onClick={(e) => handleStudioNavigate(e)}
                  className={`inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  <span>Continue Full Calibration on app.nootropic.fm</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ASYMMETRIC PRECISION BENTO + COMPARISON TABLE + LINEUP + WAITLIST */}
        <section id="hardware" className="scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 space-y-8">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isDay ? 'border-slate-900/10' : 'border-white/10'
            }`}
          >
            <div className="space-y-2 max-w-3xl">
              <div
                className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                NOOTROPIC FM SOUND SYSTEMS · Acoustic Hardware Lab
              </div>
              <h2
                className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                Why Ordinary Earbuds Blur the Effect.
              </h2>
            </div>
            <span
              className={`rounded-full border px-3.5 py-1 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                isDay
                  ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
              }`}
            >
              Stage-Gated Founding Releases
            </span>
          </div>

          {/* Asymmetric Precision Architecture Bento (12-Column Swiss Calibrated Layout) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="apple-bento-card-featured flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  01 · ACOUSTIC SEPARATION
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
                    isDay
                      ? 'border-emerald-700/25 bg-white text-[#065F46]'
                      : 'border-emerald-400/30 bg-[#0A1412] text-[#34D399]'
                  }`}
                >
                  LR4 CROSSOVER
                </span>
              </div>
              <div className="space-y-2">
                <div
                  className={`font-display text-5xl font-bold tracking-[-0.04em] sm:text-6xl ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  2×
                </div>
                <h3
                  className={`font-display text-xl font-bold tracking-tight ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  Dual Drivers Per Ear
                </h3>
                <p
                  className={`text-xs leading-relaxed sm:text-sm ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  Warm sub-bass stays on a dedicated 10 mm beryllium woofer while a precision
                  armature keeps delicate focus rhythms crystal clear — zero V-curve bloat.
                </p>
              </div>
              <div
                className={`border-t pt-3 font-mono-tech text-[10.5px] font-semibold ${
                  isDay
                    ? 'border-slate-900/10 text-[#065F46]'
                    : 'border-white/10 text-[#34D399]'
                }`}
              >
                &lt;190 HZ WOOFER · 190–4,500 HZ FOCUS ARMATURE
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="swiss-bento-card flex flex-col justify-between rounded-3xl p-6 space-y-4">
                <div
                  className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  02 · ZERO BLUETOOTH BLUR
                </div>
                <div className="space-y-2">
                  <div
                    className={`font-display text-4xl font-bold tracking-[-0.04em] ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    24-bit
                  </div>
                  <div
                    className={`font-display text-base font-bold ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    48 kHz Lossless Wireless
                  </div>
                  <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                    Normal Bluetooth deletes quiet background pulses. Lossless + LC3 preserves 100%
                    of delicate timing layers.
                  </p>
                </div>
              </div>

              <div className="swiss-bento-card flex flex-col justify-between rounded-3xl p-6 space-y-4">
                <div
                  className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  03 · CLOSED-LOOP TELEMETRY
                </div>
                <div className="space-y-2">
                  <div
                    className={`font-display text-4xl font-bold tracking-[-0.04em] ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    In-Ear
                  </div>
                  <div
                    className={`font-display text-base font-bold ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    Pulse &amp; Tension Sensing
                  </div>
                  <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                    Reads subtle heartbeat and warmth shifts right inside your ear — zero watch
                    needed.
                  </p>
                </div>
              </div>

              {/* Direct Comparison Table: Ordinary ANC Earbuds vs. NootropicFM Earbuds Pro */}
              <div
                data-testid="earbuds-comparison-table"
                className="swiss-bento-card rounded-3xl p-5 sm:col-span-2 sm:p-6 space-y-4"
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${
                    isDay ? 'border-slate-900/10' : 'border-white/10'
                  }`}
                >
                  <span
                    className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    Ordinary ANC Earbuds vs. NootropicFM Earbuds Pro
                  </span>
                  <span
                    className={`font-mono-tech text-[10px] font-semibold ${
                      isDay ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    GENERAL WELLNESS COMPARISON
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr
                        className={`border-b font-mono-tech text-[10px] uppercase tracking-wider ${
                          isDay
                            ? 'border-slate-900/10 text-[#475569]'
                            : 'border-white/10 text-[#94A3B8]'
                        }`}
                      >
                        <th className="py-2 pr-3 font-bold">Dimension</th>
                        <th className="py-2 px-3 font-bold">Ordinary ANC Earbuds</th>
                        <th
                          className={`py-2 pl-3 font-bold ${
                            isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                          }`}
                        >
                          NootropicFM Earbuds Pro
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${
                        isDay ? 'divide-slate-900/8' : 'divide-white/8'
                      }`}
                    >
                      {[
                        {
                          axis: 'QUIET',
                          ordinary: 'Blocks outside noise passively with one flat curve.',
                          pro: 'Shapes quiet + seals Left/Right 3D acoustic separation.',
                        },
                        {
                          axis: 'SOUND',
                          ordinary: 'Plays static playlists with zero awareness of your state.',
                          pro: 'Adapts focus or calm rhythm in real time as you settle.',
                        },
                        {
                          axis: 'CLARITY',
                          ordinary: 'Lossy Bluetooth erases subtle low-level phase cues.',
                          pro: '24-bit/48 kHz lossless + dual drivers isolate 190–4,500 Hz.',
                        },
                        {
                          axis: 'SENSING',
                          ordinary: 'Zero pulse or tension readout inside your ear.',
                          pro: 'Optical PPG + warmth sensors follow your rhythm hands-free.',
                        },
                      ].map((row) => (
                        <tr key={row.axis}>
                          <td
                            className={`py-2.5 pr-3 font-mono-tech text-[10px] font-bold uppercase tracking-wider align-top ${
                              isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                            }`}
                          >
                            {row.axis}
                          </td>
                          <td
                            className={`py-2.5 px-3 align-top ${
                              isDay ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {row.ordinary}
                          </td>
                          <td
                            className={`py-2.5 pl-3 font-medium align-top ${
                              isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                            }`}
                          >
                            {row.pro}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Hardware Product Bento Cards */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {HARDWARE_DROPS.map((item) => {
              const selected = selectedProduct === item.code;
              return (
                <article
                  key={item.code}
                  className={`flex flex-col justify-between overflow-hidden rounded-3xl transition ${
                    selected ? 'apple-bento-card-featured' : 'apple-bento-card'
                  }`}
                >
                  <div>
                    <div
                      className={`relative overflow-hidden border-b ${
                        isDay ? 'border-slate-900/8 bg-white' : 'border-white/10 bg-[#05080C]'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                    <div className="space-y-3 p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                            isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                          }`}
                        >
                          {item.series}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
                            isDay
                              ? 'border-slate-900/12 bg-white text-[#334155]'
                              : 'border-white/12 bg-[#080C12] text-[#CBD5E1]'
                          }`}
                        >
                          {item.statusBadge}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <h3
                          className={`font-display text-base sm:text-[17px] font-bold tracking-tight leading-snug ${
                            isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <span
                          className={`font-display text-xl font-bold shrink-0 ${
                            isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                          }`}
                        >
                          {item.price}
                        </span>
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                        }`}
                      >
                        {item.subPrice}
                      </div>

                      <ul
                        className={`space-y-1.5 pt-1 text-xs leading-relaxed ${
                          isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                        }`}
                      >
                        {item.specs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <Check
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isDay ? 'text-[#047857]' : 'text-[#34D399]'
                              }`}
                            />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>

                      <p
                        className={`rounded-2xl border p-3.5 text-[11px] leading-relaxed ${
                          isDay
                            ? 'border-slate-900/8 bg-white text-[#334155]'
                            : 'border-white/10 bg-[#070A10] text-[#CBD5E1]'
                        }`}
                      >
                        {item.acousticRationale}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <button
                      type="button"
                      onClick={() => scrollToWaitlistWithProduct(item.code)}
                      className={
                        selected
                          ? 'btn-aurora inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold'
                          : `inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                              isDay
                                ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                                : 'border-white/15 bg-[#121822] text-[#F5F5F7] hover:border-white/30'
                            }`
                      }
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {selected ? `Selected · Reserve ${item.name}` : `Select ${item.name}`}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Founding Batch Reservation (#waitlist + #waitlist-form) */}
          <div id="waitlist" className="apple-bento-card-featured scroll-mt-36 rounded-3xl p-6 sm:p-8">
            <div id="waitlist-form" className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-6">
                <div
                  className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  FOUNDING BATCH PRIORITY ACCESS · HSA/FSA FRIENDLY ROADMAP
                </div>
                <h3
                  className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  Reserve Your Spot for{' '}
                  {HARDWARE_DROPS.find((d) => d.code === selectedProduct)?.name}
                </h3>
                <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  No upfront payment today. Enter your email to claim a numbered Founding Batch
                  queue slot and private invitation pricing ($119 Pre-Order Bundle w/ 1 Yr
                  NootropicFM Pro).
                </p>
                <p className={`text-[11px] ${isDay ? 'text-[#334155]' : 'text-[#94A3B8]'}`}>
                  Hardware &amp; OEM:{' '}
                  <a
                    href="mailto:partners@nootropic.fm"
                    className={`font-mono-tech font-semibold underline-offset-2 hover:underline ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    partners@nootropic.fm
                  </a>{' '}
                  · Executive desk:{' '}
                  <a
                    href="mailto:founders@nootropic.fm"
                    className={`font-mono-tech font-semibold underline-offset-2 hover:underline ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    founders@nootropic.fm
                  </a>
                </p>
              </div>

              <div className="lg:col-span-6">
                {reservedQueue !== null ? (
                  <div
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-xs ${
                      isDay
                        ? 'border-emerald-700/35 bg-white text-[#0F172A]'
                        : 'border-emerald-400/45 bg-emerald-500/12 text-[#F5F5F7]'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`}
                    />
                    <div>
                      <div className="font-semibold">
                        Founding Batch Spot #{String(reservedQueue).padStart(4, '0')} Confirmed
                      </div>
                      <div className={`text-[11px] ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                        <strong>{waitlistEmail.trim()}</strong> is locked in for{' '}
                        {HARDWARE_DROPS.find((d) => d.code === selectedProduct)?.name}. Meanwhile,
                        start streaming on{' '}
                        <a
                          href={studioRootUrl}
                          onClick={(e) => handleStudioNavigate(e)}
                          className={`font-semibold underline ${
                            isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                          }`}
                        >
                          app.nootropic.fm
                        </a>
                        .
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleWaitlistSubmit(e)} className="space-y-2">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="email"
                        required
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                        placeholder="you@domain.com — reserve Founding Batch queue..."
                        className={`flex-1 rounded-full border px-4 py-3 text-xs focus:border-emerald-500 focus:outline-none ${
                          isDay
                            ? 'border-slate-900/18 bg-white text-[#0F172A] placeholder-slate-500'
                            : 'border-white/15 bg-[#090D14] text-[#F5F5F7] placeholder-[#94A3B8]'
                        }`}
                      />
                      <button
                        type="submit"
                        disabled={waitlistBusy}
                        className="btn-aurora inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-semibold disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>{waitlistBusy ? 'Reserving...' : 'Join Founding Waitlist'}</span>
                      </button>
                    </div>
                    {waitlistError && (
                      <p className={`text-xs font-medium ${isDay ? 'text-rose-700' : 'text-rose-300'}`}>
                        {waitlistError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: THE AUDIO STUDIO PLATFORM BENTO (app.nootropic.fm) */}
        <section id="platform" className="scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 space-y-8">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isDay ? 'border-slate-900/10' : 'border-white/10'
            }`}
          >
            <div className="space-y-1.5 max-w-2xl">
              <div
                className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Self-Learning Neural Engine · app.nootropic.fm
              </div>
              <h2
                className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                How the AI Learns Your Brain.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildStudioUrl({ screen: 'studylab' })}
                onClick={(e) => handleStudioNavigate(e, { screen: 'studylab' })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/30'
                    : 'border-white/15 bg-[#0F1520] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                <FlaskConical
                  className={`h-3.5 w-3.5 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`}
                />
                <span>Study Lab</span>
              </a>
              <a
                href={buildStudioUrl({ screen: 'insights' })}
                onClick={(e) => handleStudioNavigate(e, { screen: 'insights' })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/30'
                    : 'border-white/15 bg-[#0F1520] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                <BarChart3
                  className={`h-3.5 w-3.5 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`}
                />
                <span>Research Brain</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
            {[
              {
                step: '01 · CURRENT STATE',
                title: 'How You Feel Now',
                body: 'Maps your 2D Energy × Clarity coordinates and cognitive baseline in seconds.',
                span: 'lg:col-span-3',
              },
              {
                step: '02 · TARGET STATE',
                title: 'Where You Want to Arrive',
                body: 'Deep Flow, Sharp Focus, Energy Lift, Calm Reset, Sleep, or any open custom goal.',
                span: 'lg:col-span-3',
              },
              {
                step: '03 · STUDY SYNTHESIS',
                title: 'Live Neuroscience Protocols',
                body: 'Compiles peer-reviewed NIH PubMed & OpenAlex studies directly into 48 kHz LR4 music.',
                span: 'lg:col-span-3',
              },
              {
                step: '04 · AI ADAPTATION',
                title: "Learns Your Brain's Reaction",
                body: 'Tracks PVT reaction speed, retention & 25% blind sham delta via Bayesian Thompson Sampling.',
                span: 'lg:col-span-3',
              },
            ].map((card) => (
              <div key={card.step} className={`swiss-bento-card rounded-3xl p-5 space-y-1.5 ${card.span}`}>
                <div
                  className={`font-mono-tech text-[10.5px] font-bold ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  {card.step}
                </div>
                <div
                  className={`font-display text-base font-bold ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  {card.title}
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {card.body}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {OUTCOME_LAUNCHERS.map((goal) => (
              <a
                key={goal.target}
                href={buildStudioUrl({ target: goal.target, durationMin: goal.durationMin })}
                onClick={(e) =>
                  handleStudioNavigate(e, { target: goal.target, durationMin: goal.durationMin })
                }
                className="swiss-bento-card group flex flex-col justify-between rounded-3xl p-5"
              >
                <div className="space-y-1.5">
                  <div
                    className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    {goal.hzTag} · {goal.durationMin}m
                  </div>
                  <div
                    className={`font-display text-lg font-bold ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {goal.label}
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                    }`}
                  >
                    {goal.desc}
                  </p>
                </div>
                <div
                  className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  <span>Launch in Studio</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </a>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            <div className="apple-bento-card-featured flex flex-col justify-between rounded-3xl p-6 space-y-2 lg:col-span-5">
              <div
                className={`font-display text-3xl sm:text-4xl font-bold tracking-[-0.04em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                190–4.5k Hz
              </div>
              <div
                className={`font-mono-tech text-[10.5px] font-bold ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                3-BAND LR4 CROSSOVER ARCHITECTURE
              </div>
              <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                Modulates only <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>190–4,500 Hz</strong> so warm sub-bass and upper harmonics stay clean and fatigue-free.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-7">
              <div className="swiss-bento-card rounded-3xl p-5 space-y-1.5">
                <div
                  className={`font-display text-2xl font-bold tracking-tight ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  10 + ∞
                </div>
                <div
                  className={`font-mono-tech text-[10.5px] font-bold ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  10 GENRES + ENDLESS STREAM
                </div>
                <p className={`text-xs ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  Remastered <code className="font-mono-tech font-semibold">-15.5 LUFS</code> lyric-free
                  tracks paired with infinite procedural and Lyria RealTime synthesis.
                </p>
              </div>
              <div className="swiss-bento-card rounded-3xl p-5 space-y-1.5">
                <div
                  className={`font-display text-2xl font-bold tracking-tight ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  0.96×
                </div>
                <div
                  className={`font-mono-tech text-[10.5px] font-bold ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  ALANYA STUDIO CONCIERGE
                </div>
                <p className={`text-xs ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  Calm spoken briefings by Alanya with -20 dB vocal ducking and gradual 6-second music bloom.
                </p>
              </div>
              <div className="swiss-bento-card rounded-3xl p-5 space-y-1.5">
                <div
                  className={`font-display text-2xl font-bold tracking-tight ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  25%
                </div>
                <div
                  className={`font-mono-tech text-[10.5px] font-bold ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  MEASURABLE RESEARCH BRAIN
                </div>
                <p className={`text-xs ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  Pre/post Psychomotor Vigilance Task (PVT ms), motor tapping CV, BLE HRV &amp; blind sham verification.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: THE NEXT AI CATEGORY & 3-STAGE MASTER PLAN (#investors) */}
        <section id="investors" className="scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 space-y-8">
          <div
            className={`flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
              isDay ? 'border-slate-900/10' : 'border-white/10'
            }`}
          >
            <div className="max-w-2xl space-y-1.5">
              <div
                className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                THE NEXT AI CATEGORY &amp; 3-STAGE MASTER PLAN
              </div>
              <h2
                className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                After Text, Image, and Video Comes Human State.
              </h2>
              <p className={`text-xs leading-relaxed sm:text-sm ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                Screen media is saturated. Tuning human cognitive state in real time without pills or
                screens is the next generational AI platform.
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-3.5 py-1 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                isDay
                  ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
              }`}
            >
              Software Live · Hardware Pilot · Unscrapable Moat
            </span>
          </div>

          {/* AI Category Progression Map */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                era: '01 · GENERATIVE TEXT',
                leader: 'OpenAI',
                domain: 'Language & Reasoning',
                output: 'Generates words and code on a screen.',
                featured: false,
              },
              {
                era: '02 · GENERATIVE IMAGE',
                leader: 'Midjourney',
                domain: 'Visual Synthesis',
                output: 'Generates pixels and art on a screen.',
                featured: false,
              },
              {
                era: '03 · GENERATIVE VIDEO',
                leader: 'Higgsfield · Runway',
                domain: 'Motion & Cinema',
                output: 'Generates video frames on a screen.',
                featured: false,
              },
              {
                era: '04 · GENERATIVE HUMAN STATE',
                leader: 'NootropicFM',
                domain: 'AI to Tune Your Mind',
                output:
                  'Closed-loop 48 kHz sound plus in-ear sensors tuning focus, calm, and flow in real time.',
                featured: true,
              },
            ].map((node) => (
              <div
                key={node.era}
                className={`flex flex-col justify-between rounded-3xl p-5 space-y-3 ${
                  node.featured ? 'apple-bento-card-featured' : 'swiss-bento-card'
                }`}
              >
                <div className="space-y-1.5">
                  <div
                    className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] ${
                      node.featured
                        ? isDay
                          ? 'text-[#065F46]'
                          : 'text-[#34D399]'
                        : isDay
                          ? 'text-[#475569]'
                          : 'text-[#94A3B8]'
                    }`}
                  >
                    {node.era}
                  </div>
                  <div
                    className={`font-display text-xl font-bold tracking-tight ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {node.leader}
                  </div>
                  <div
                    className={`text-xs font-semibold ${
                      node.featured
                        ? isDay
                          ? 'text-[#065F46]'
                          : 'text-[#34D399]'
                        : isDay
                          ? 'text-[#0369A1]'
                          : 'text-[#38BDF8]'
                    }`}
                  >
                    {node.domain}
                  </div>
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {node.output}
                </p>
              </div>
            ))}
          </div>

          {/* 3-Stage Master Plan */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[
              {
                stage: 'STAGE 01 · LIVE EVERYWHERE TODAY',
                badge: 'app.nootropic.fm',
                title: 'Zero-Friction Browser AI on Any Headphones',
                body: 'Our 48 kHz AudioWorklet DSP runs natively on client devices worldwide at near-zero marginal compute, turning hundreds of millions of existing headphones into an instant state-tuning studio verified by 20-Trial PVT speed and 25% blind sham controls.',
                footer: 'LIVE NOW · 48 KHZ CLIENT DSP + PVT PROOF',
                featured: false,
              },
              {
                stage: 'STAGE 02 · CLOSED-LOOP AUTOPILOT',
                badge: 'Earbuds Pro · $249',
                title: 'The Ear Canal as Pure Biometric Interface',
                body: 'The ear canal is the cleanest non-invasive sensor window on the human body. Optical PPG pulse, thermal tension sensing, dual drivers, and lossless 24-bit/48 kHz wireless close the loop hands-free.',
                footer: 'ACTIVE HK / SHENZHEN PILOT SUPPLY CHAIN',
                featured: false,
              },
              {
                stage: 'STAGE 03 · PROPRIETARY STATE OS',
                badge: 'Unscrapable Moat',
                title: 'A Human-State Dataset Big AI Cannot Scrape',
                body: 'Every consented session pairs live [Biometric Signal + Acoustic Vector -> Verified Focus/Calm Shift]. Foundation model labs can scrape the public web; only closed-loop in-ear acoustics earn real-time human cognitive telemetry.',
                footer: 'EMPIRICAL-BAYES NEURAL STATE FLYWHEEL',
                featured: true,
              },
            ].map((item) => (
              <div
                key={item.stage}
                className={`flex flex-col justify-between rounded-3xl p-6 space-y-5 ${
                  item.featured ? 'apple-bento-card-featured' : 'apple-bento-card'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] ${
                        isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                      }`}
                    >
                      {item.stage}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
                        isDay
                          ? 'border-slate-900/12 bg-white text-[#334155]'
                          : 'border-white/12 bg-[#080C12] text-[#CBD5E1]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3
                    className={`font-display text-lg font-bold tracking-tight ${
                      isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed ${
                      isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                    }`}
                  >
                    {item.body}
                  </p>
                </div>
                <div
                  className={`border-t pt-3 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                    isDay
                      ? 'border-slate-900/10 text-[#065F46]'
                      : 'border-white/10 text-[#34D399]'
                  }`}
                >
                  {item.footer}
                </div>
              </div>
            ))}
          </div>

          {/* 3-Second Direct Line: Strategic Partners & Tier-1 Investors */}
          <div className="apple-bento-card-featured rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-2">
                <div
                  className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  3-SECOND DIRECT LINE · PRE-SEED ROUND OPEN ($450K TARGET)
                </div>
                <h3
                  className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  Strategic AI, Silicon &amp; Venture Leaders: Talk Directly to the Founder.
                </h3>
                <p
                  className={`text-xs leading-relaxed sm:text-sm ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  The 48 kHz engine is deployed, blinded sham + 20-Trial PVT verification is live,
                  and Hong Kong / Shenzhen ODM engagement is active. Review the full institutional
                  memo or write directly to founder{' '}
                  <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>Vasi Cicarac</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href="/investors/"
                  className="btn-aurora inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <span>Read Investor Memo</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </a>
                <a
                  href="mailto:investors@nootropic.fm?subject=NootropicFM%20%E2%80%94%20AI%20to%20Tune%20Your%20Mind%20Conversation"
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                    isDay
                      ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                      : 'border-white/18 bg-[#0D131D] text-[#F5F5F7] hover:border-white/35'
                  }`}
                >
                  <Mail className={`h-3.5 w-3.5 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`} />
                  <span>investors@nootropic.fm</span>
                </a>
                <a
                  href="mailto:founders@nootropic.fm?subject=Strategic%20Direct%20Line%20%E2%80%94%20NootropicFM"
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                    isDay
                      ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                      : 'border-white/18 bg-[#0D131D] text-[#F5F5F7] hover:border-white/35'
                  }`}
                >
                  <span>founders@nootropic.fm</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: PRICING & BUNDLES BENTO */}
        <section id="pricing" className="scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 space-y-7">
          <div className="space-y-1.5 text-center">
            <div
              className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              TRANSPARENT ECOSYSTEM PRICING
            </div>
            <h2
              className={`font-display text-2xl font-bold tracking-[-0.03em] sm:text-4xl ${
                isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
              }`}
            >
              Start Free in Your Browser. Bundle Hardware Anytime.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="apple-bento-card flex flex-col justify-between rounded-3xl p-7 space-y-5">
              <div className="space-y-2">
                <div
                  className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                    isDay ? 'text-[#334155]' : 'text-[#94A3B8]'
                  }`}
                >
                  FREE CALIBRATION
                </div>
                <div
                  className={`font-display text-4xl font-bold tracking-tight ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  $0
                </div>
                <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  Daily 5-minute calibrated sessions on any earbuds, Study Lab access, and Huggins
                  phase check.
                </p>
              </div>
              <a
                href={studioRootUrl}
                onClick={(e) => handleStudioNavigate(e)}
                className={`inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                    : 'border-white/15 bg-[#121822] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                <span>Open Free Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="apple-bento-card-featured flex flex-col justify-between rounded-3xl p-7 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    NOOTROPICFM PRO
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-bold ${
                      isDay
                        ? 'border-emerald-700/30 bg-white text-[#065F46]'
                        : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
                    }`}
                  >
                    7-DAY FREE TRIAL
                  </span>
                </div>
                <div
                  className={`font-display text-4xl font-bold tracking-tight ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  $59
                  <span
                    className={`text-sm font-medium ${isDay ? 'text-[#334155]' : 'text-[#94A3B8]'}`}
                  >
                    /year
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  Unlimited 20–60 min sessions, all 10 Studio Mix styles, Endless Stream, synced
                  across both{' '}
                  <code className={`font-mono-tech font-semibold ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                    nootropic.fm
                  </code>{' '}
                  &amp;{' '}
                  <code className={`font-mono-tech font-semibold ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                    app.nootropic.fm
                  </code>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenProModal}
                className="btn-aurora inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
              >
                <Crown className="h-3.5 w-3.5 shrink-0" />
                <span>{profile?.planTier === 'pro' ? 'Manage Pro Plan' : 'Start 7-Day Free Trial'}</span>
              </button>
            </div>

            <div className="apple-bento-card flex flex-col justify-between rounded-3xl p-7 space-y-5">
              <div className="space-y-2">
                <div
                  className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  EARBUDS PRO WIRELESS BUNDLE
                </div>
                <div
                  className={`font-display text-4xl font-bold tracking-tight ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  $249{' '}
                  <span
                    className={`text-sm font-medium ${isDay ? 'text-[#334155]' : 'text-[#94A3B8]'}`}
                  >
                    (+ 1 Yr Pro)
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  100% Cordless Orbital Phase-Ring IEM with In-Ear PPG HRV + 12 months NootropicFM
                  Biometric Pro. (Optional $129 USB-C wired edition also in waitlist.)
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToWaitlistWithProduct('earbuds_pro_hrv')}
                className={`inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                  isDay
                    ? 'border-slate-900/15 bg-white text-[#0F172A] hover:border-slate-900/35'
                    : 'border-white/15 bg-[#121822] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                <Headphones
                  className={`h-3.5 w-3.5 shrink-0 ${isDay ? 'text-[#047857]' : 'text-[#34D399]'}`}
                />
                <span>Reserve Earbuds Pro</span>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 7: OFFICIAL DEPARTMENT DIRECTORY & SEO/SCIENCE RESOURCES */}
        <section id="contact" className="apple-bento-card scroll-mt-36 sm:scroll-mt-40 xl:scroll-mt-36 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <div
                className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                OFFICIAL DEPARTMENT DIRECTORY · NOOTROPIC.FM
              </div>
              <h2
                className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                Direct Role-Based Contact Channels
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href="/science/"
                className={`rounded-full border px-3.5 py-1.5 font-semibold transition ${
                  isDay
                    ? 'border-slate-900/12 bg-white text-[#0F172A] hover:border-slate-900/30'
                    : 'border-white/15 bg-[#0D131D] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                Science Atlas →
              </a>
              <a
                href="/compare/"
                className={`rounded-full border px-3.5 py-1.5 font-semibold transition ${
                  isDay
                    ? 'border-slate-900/12 bg-white text-[#0F172A] hover:border-slate-900/30'
                    : 'border-white/15 bg-[#0D131D] text-[#F5F5F7] hover:border-white/30'
                }`}
              >
                DSP vs. Playlists →
              </a>
              <a
                href="/contact/"
                className={`rounded-full border px-3.5 py-1.5 font-semibold transition ${
                  isDay
                    ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46] hover:bg-[#D5F2E6]'
                    : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399] hover:bg-emerald-500/20'
                }`}
              >
                Fact Sheet &amp; Press →
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { role: 'General & Product', email: 'hello@nootropic.fm' },
              { role: 'Partnerships & OEM', email: 'partners@nootropic.fm' },
              { role: 'Research & Datasets', email: 'research@nootropic.fm' },
              { role: 'Press & Briefings', email: 'press@nootropic.fm' },
              { role: 'Investor Relations', email: 'investors@nootropic.fm' },
              { role: 'Founder Desk · Vasi Cicarac', email: 'founders@nootropic.fm' },
              { role: 'Listener Support', email: 'support@nootropic.fm' },
              { role: 'Privacy & Data Rights', email: 'privacy@nootropic.fm' },
            ].map((dept) => (
              <div
                key={dept.email}
                className={`rounded-2xl border px-4 py-3 space-y-1 ${
                  isDay ? 'border-slate-900/8 bg-white' : 'border-white/10 bg-[#080C12]'
                }`}
              >
                <div
                  className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                    isDay ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {dept.role}
                </div>
                <a
                  href={`mailto:${dept.email}`}
                  className={`block font-mono-tech text-xs font-semibold underline-offset-2 hover:underline ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  {dept.email}
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer
        className={`relative z-10 border-t px-4 py-7 text-center text-[11px] ${
          isDay
            ? 'border-slate-900/[0.08] text-[#475569]'
            : 'border-white/[0.06] text-[#94A3B8]'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <span>
            nootropic.fm &amp; NOOTROPIC FM SOUND SYSTEMS · General cognitive wellness audio &amp;
            reference acoustic hardware (not a medical device). Listeners 18+.
          </span>
          <a
            href={studioRootUrl}
            onClick={(e) => handleStudioNavigate(e)}
            className={`font-semibold underline-offset-2 hover:underline ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            app.nootropic.fm Audio Studio →
          </a>
          <button
            type="button"
            onClick={onOpenPrivacyModal}
            className={`inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline ${
              isDay ? 'text-[#0F172A] hover:text-[#065F46]' : 'text-[#CBD5E1] hover:text-[#34D399]'
            }`}
          >
            <ShieldCheck className="h-3 w-3" />
            <span>Privacy &amp; Delete Data</span>
          </button>
          <a href="/science/" className="underline-offset-2 hover:underline">
            Science Atlas
          </a>
          <a href="/compare/" className="underline-offset-2 hover:underline">
            DSP vs. Playlists
          </a>
          <a href="/investors/" className="underline-offset-2 hover:underline">
            Investors
          </a>
          <a href="/partners/" className="underline-offset-2 hover:underline">
            R&amp;D Partners
          </a>
          <a href="/contact/" className="underline-offset-2 hover:underline">
            Contact Directory
          </a>
          <a href="/privacy/" className="underline-offset-2 hover:underline">
            Privacy Policy
          </a>
          <a href="/terms/" className="underline-offset-2 hover:underline">
            Terms
          </a>
          <a href="/llms.txt" className="underline-offset-2 hover:underline">
            llms.txt
          </a>
          <a
            href="mailto:hello@nootropic.fm"
            className={`inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            <Mail className="h-3 w-3" />
            <span>hello@nootropic.fm</span>
          </a>
          <a
            href="mailto:founders@nootropic.fm"
            className={`inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline ${
              isDay ? 'text-[#065F46]' : 'text-[#34D399]'
            }`}
          >
            <span>founders@nootropic.fm</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
