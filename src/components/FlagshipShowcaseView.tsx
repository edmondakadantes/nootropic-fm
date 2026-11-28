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

  const demoRef = useRef<ShowcaseMiniDemo | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDay = themeMode === 'daylight';

  useEffect(() => {
    return () => {
      demoRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!demoPlaying) return undefined;
    const id = window.setInterval(() => {
      setDemoSecLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [demoPlaying]);

  // 60fps Oscilloscope visualizer synced to live ShowcaseMiniDemo or standby phase preview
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
      const h = Math.max(92, Math.floor(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = isDay ? '#FFFFFF' : '#030706';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.08)' : 'rgba(52, 211, 153, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 1; gx < 8; gx++) {
        const x = Math.round((gx / 8) * w) + 0.5;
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

      const hasLive = demoPlaying && demoRef.current?.getWaveformSamples(sampleBuf);
      ctx.beginPath();
      const N = 220;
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
              ? 0.52 + 0.48 * Math.sin(norm * Math.PI * 6 - phase * 0.9)
              : demoMode === 'huggins_600'
                ? 0.35 + 0.25 * Math.sin(norm * Math.PI * 19 + phase * 1.4)
                : 0.42;
          const carrier =
            demoMode === 'huggins_600'
              ? Math.sin(norm * Math.PI * 36 - phase * 2.7) * 0.5 +
                Math.sin(norm * Math.PI * 59 + phase * 1.9) * 0.35
              : Math.sin(norm * Math.PI * 26 - phase * 2.2);
          yVal = carrier * env * 0.72;
        }
        const y = midY - yVal * (h * 0.36);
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
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.restore();

      phase += demoPlaying ? 0.09 : 0.03;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [demoMode, demoPlaying, isDay]);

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
                Neural Tuning AI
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

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-14 px-3.5 pt-3 pb-12 sm:space-y-24 sm:px-6 sm:pt-7">
        {/* SECTION 1: APPLE KEYNOTE ABOVE-THE-FOLD HERO + FULL-BLEED 3D STAGE */}
        <section className="animate-rise space-y-3 sm:space-y-6">
          {/* Row 1: Clean Typographic Eyebrow + Segmented Hardware Inspection Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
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

          {/* Row 2: Monumental Apple Keynote Typography + 2 Primary CTAs (Zero Box-in-Box) */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="max-w-[760px] space-y-1.5 sm:space-y-2.5">
              <h1
                className={`font-display text-[23px] leading-[1.07] font-bold tracking-[-0.03em] sm:text-4xl lg:text-[45px] lg:leading-[1.04] ${
                  isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                }`}
              >
                Earbuds That Feel How You Feel —{' '}
                <span className="text-aurora">
                  And Tune Your <span className="sm:whitespace-nowrap">Mind Live.</span>
                </span>
              </h1>
              <p
                className={`text-[12px] leading-snug sm:text-base sm:leading-relaxed ${
                  isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                }`}
              >
                Ordinary earbuds play blind.{' '}
                <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>Earbuds Pro</strong>{' '}
                sense your pulse and tension inside your ear and tune your sound live — or test the
                AI studio free on{' '}
                <code className={`font-mono-tech font-semibold ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}>
                  app.nootropic.fm
                </code>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
              <a
                href={studioRootUrl}
                onClick={(e) => handleStudioNavigate(e)}
                className="btn-aurora inline-flex min-h-[38px] sm:min-h-[46px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm"
              >
                <Zap className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>Launch Audio Studio</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              </a>
              <button
                type="button"
                onClick={() => scrollToWaitlistWithProduct('earbuds_pro_hrv')}
                className={`inline-flex min-h-[38px] sm:min-h-[46px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:px-5 sm:py-2.5 sm:text-sm ${
                  isDay
                    ? 'border-slate-900/16 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/35 hover:bg-[#EAECEF]'
                    : 'border-white/18 bg-[#0F1520] text-[#F5F5F7] hover:border-white/35 hover:bg-[#172030]'
                }`}
              >
                <span>Reserve Earbuds Pro · $249</span>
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
                sub: 'Reads pulse & stress inside your ear — zero watch',
              },
              {
                title: '2. Sound Adapts Live',
                sub: 'Adjusts the focus or calm rhythm automatically',
              },
              {
                title: '3. You Feel the Shift',
                sub: 'Effortless deep focus or calm — zero buttons',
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
                  <div className="p-4 sm:p-6">
                    <div
                      className={`rounded-2xl border p-3 sm:p-5 ${
                        isDay
                          ? 'border-slate-900/10 bg-white'
                          : 'border-white/10 bg-[#05080C]'
                      }`}
                    >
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

        {/* SECTION 2: 30-SECOND INTERACTIVE IN-EAR SOUND PROOF BENTO */}
        <section id="demo" className="scroll-mt-28 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div
                className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                  isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                }`}
              >
                <Waves className="h-3.5 w-3.5" />
                30-Second Interactive Proof · Put Both Earbuds In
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
                        : 'apple-bento-card hover:opacity-95'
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

            <div className="apple-bento-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div
                  className={`inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  Live 48 kHz Envelope · {DEMO_MODES.find((x) => x.id === demoMode)?.label}
                </div>
                <span
                  className={`font-mono-tech text-[10.5px] font-semibold ${
                    isDay ? 'text-[#334155]' : 'text-[#94A3B8]'
                  }`}
                >
                  {demoPlaying ? `LIVE AUDIO · ${demoSecLeft}s` : 'STANDBY PREVIEW · TAP PLAY'}
                </span>
              </div>

              <div
                className={`overflow-hidden rounded-2xl border ${
                  isDay ? 'border-slate-900/10 bg-white' : 'border-white/12 bg-[#030706]'
                }`}
              >
                <canvas
                  ref={scopeCanvasRef}
                  className="block h-40 w-full sm:h-48"
                  aria-label="Live Acoustic Envelope Oscilloscope"
                />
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

        {/* SECTION 3: APPLE BENTO HARDWARE ECOSYSTEM + PHYSICS + WAITLIST */}
        <section id="hardware" className="scroll-mt-28 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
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

          {/* Anchor-Metric Apple Bento Strip (Memorable in 5 Seconds) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                metric: '2×',
                title: 'Dual Drivers Per Ear',
                body: 'Warm bass stays on its own speaker so delicate focus rhythms never sound muddy.',
              },
              {
                metric: '24-bit',
                title: '48 kHz Lossless Wireless',
                body: 'Normal Bluetooth deletes quiet background pulses. Ours keep 100% intact.',
              },
              {
                metric: 'In-Ear',
                title: 'Pulse & Tension Sensing',
                body: 'Reads subtle heartbeat and warmth shifts right inside your ear — zero watch needed.',
              },
            ].map((bento) => (
              <div key={bento.title} className="apple-bento-card rounded-3xl p-6 space-y-2">
                <div
                  className={`font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl ${
                    isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                  }`}
                >
                  {bento.metric}
                </div>
                <div
                  className={`font-display text-base font-bold ${
                    isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                  }`}
                >
                  {bento.title}
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {bento.body}
                </p>
              </div>
            ))}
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
                          className={`font-display text-lg font-bold tracking-tight ${
                            isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <span
                          className={`font-display text-xl font-bold ${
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
          <div id="waitlist" className="apple-bento-card-featured scroll-mt-28 rounded-3xl p-6 sm:p-8">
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
        <section id="platform" className="scroll-mt-28 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01 · CURRENT STATE',
                title: 'How You Feel Now',
                body: 'Maps your 2D Energy × Clarity coordinates and cognitive baseline in seconds.',
              },
              {
                step: '02 · TARGET STATE',
                title: 'Where You Want to Arrive',
                body: 'Deep Flow, Sharp Focus, Energy Lift, Calm Reset, Sleep, or any open custom goal.',
              },
              {
                step: '03 · STUDY SYNTHESIS',
                title: 'Live Neuroscience Protocols',
                body: 'Compiles peer-reviewed NIH PubMed & OpenAlex studies directly into 48 kHz LR4 music.',
              },
              {
                step: '04 · AI ADAPTATION',
                title: "Learns Your Brain's Reaction",
                body: 'Tracks PVT reaction speed, retention & 25% blind sham delta via Bayesian Thompson Sampling.',
              },
            ].map((card) => (
              <div key={card.step} className="apple-bento-card rounded-3xl p-5 space-y-1.5">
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
                className="apple-bento-card group flex flex-col justify-between rounded-3xl p-5 transition hover:-translate-y-0.5"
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="apple-bento-card rounded-3xl p-5 space-y-1.5">
              <div
                className={`font-display text-2xl font-bold tracking-tight ${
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
                3-BAND LR4 CROSSOVER
              </div>
              <p className={`text-xs ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                Modulates only <strong className={isDay ? 'text-[#0F172A]' : 'text-white'}>190–4,500 Hz</strong> so warm sub-bass and upper harmonics stay clean.
              </p>
            </div>
            <div className="apple-bento-card rounded-3xl p-5 space-y-1.5">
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
            <div className="apple-bento-card rounded-3xl p-5 space-y-1.5">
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
            <div className="apple-bento-card rounded-3xl p-5 space-y-1.5">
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
        </section>

        {/* SECTION 5: PRICING & BUNDLES BENTO */}
        <section id="pricing" className="scroll-mt-28 space-y-7">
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

        {/* SECTION 6: OFFICIAL DEPARTMENT DIRECTORY & SEO/SCIENCE RESOURCES */}
        <section id="contact" className="apple-bento-card scroll-mt-28 rounded-3xl p-6 sm:p-8 space-y-6">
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
              { role: 'Founder Desk', email: 'founders@nootropic.fm' },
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
