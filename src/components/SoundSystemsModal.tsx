import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Cpu,
  Headphones,
  Radio,
  ShieldCheck,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { api } from '../lib/api';

const ExplodedEarbudsStage = lazy(() => import('./ExplodedEarbudsStage'));

export type SoundSystemProductCode =
  | 'earbuds_01_usb_c'
  | 'earbuds_pro_hrv'
  | 'sound_system_01';

interface SoundSystemsModalProps {
  profileId?: string;
  onClose: () => void;
}

const HARDWARE_LINEUP: Array<{
  code: SoundSystemProductCode;
  series: string;
  name: string;
  badge: string;
  specLine: string;
  description: string;
}> = [
  {
    code: 'earbuds_pro_hrv',
    series: 'FLAGSHIP CORDLESS · READS YOUR STATE LIVE',
    name: 'NootropicFM Earbuds Pro (Wireless In-Ear Pulse AI)',
    badge: 'Flagship Cordless · Priority',
    specLine: '100% Cordless Lossless · In-Ear Pulse & Stress Sensors · Dual Drivers',
    description:
      'Cordless Orbital Ring earbuds that read your heartbeat timing and tension shifts directly inside your ear so the AI adapts your focus and calm music live.',
  },
  {
    code: 'sound_system_01',
    series: 'DESK & BEDSIDE · EAR-FREE',
    name: 'NootropicFM Sound System 01',
    badge: 'Desk & Sleep Concept',
    specLine: 'Precision Left/Right Wave Array · Automatic Daylight-to-Amber Lighting',
    description:
      'Desk and bedside instrument that projects clean Left and Right sound straight to your ears without wearing headphones.',
  },
  {
    code: 'earbuds_01_usb_c',
    series: 'PURE WIRED EDITION · PLUG & PLAY USB-C',
    name: 'NootropicFM Earbuds 01 (Wired USB-C)',
    badge: 'Zero-Battery Studio Option',
    specLine: '24-bit / 48 kHz Studio USB-C Chip · Dual Speakers · Noise-Blocking Tips',
    description:
      'Wired USB-C studio earbuds with zero wireless compression and zero battery charging for long fixed-desk deep-work sessions.',
  },
];

export function SoundSystemsModal({ profileId, onClose }: SoundSystemsModalProps) {
  const [selectedProduct, setSelectedProduct] =
    useState<SoundSystemProductCode>('earbuds_pro_hrv');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservedQueue, setReservedQueue] = useState<number | null>(null);
  const [themeMode, setThemeMode] = useState<'night' | 'daylight'>(() =>
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'daylight'
      ? 'daylight'
      : 'night'
  );

  const isDay = themeMode === 'daylight';

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const sync = () => {
      setThemeMode(
        document.documentElement.getAttribute('data-theme') === 'daylight' ? 'daylight' : 'night'
      );
    };
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address to reserve your Founding Batch spot.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.joinHardwareWaitlist({
        email: cleanEmail,
        productCode: selectedProduct,
        profileId,
      });
      setReservedQueue(res.queueNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join waitlist right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-3.5 sm:p-4 backdrop-blur-md ${
        isDay ? 'bg-slate-900/45' : 'bg-black/80'
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="NootropicFM Sound Systems Hardware Lab"
        className={`animate-step my-auto w-full max-w-2xl rounded-3xl border p-5 sm:p-7 space-y-5 shadow-2xl ${
          isDay
            ? 'border-slate-900/12 bg-white text-[#0F172A]'
            : 'border-white/14 bg-[#070B11] text-[#F5F5F7]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-3 border-b pb-4 ${
            isDay ? 'border-slate-900/10' : 'border-white/10'
          }`}
        >
          <div className="space-y-1.5">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] ${
                isDay
                  ? 'border-emerald-700/30 bg-[#E6F7F0] text-[#065F46]'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-[#34D399]'
              }`}
            >
              <Radio className="h-3 w-3 shrink-0" />
              NootropicFM Sound Systems · Acoustic Hardware Lab
            </div>
            <h2
              className={`font-display text-xl font-bold tracking-[-0.03em] sm:text-2xl ${
                isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'
              }`}
            >
              Why In-Ear Buds Unlock the Full Effect — And What Earbuds Pro Adds
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-full border p-2 transition ${
              isDay
                ? 'border-slate-900/12 text-[#334155] hover:bg-[#F5F5F7] hover:text-[#0F172A]'
                : 'border-white/12 text-[#CBD5E1] hover:bg-white/10 hover:text-white'
            }`}
            aria-label="Close Sound Systems modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Plain-English Laws of In-Ear Tuning */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div
            className={`swiss-bento-card rounded-2xl p-3.5 space-y-1.5 ${
              isDay ? 'bg-[#F8FAFC]' : 'bg-[#0B1018]'
            }`}
          >
            <div
              className={`inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              01 · Pure Left &amp; Right
            </div>
            <p className={`text-[11px] leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
              Open laptop speakers mix Left and Right sound in the room. In-ear buds keep each ear
              cleanly separated.
            </p>
          </div>
          <div
            className={`swiss-bento-card rounded-2xl p-3.5 space-y-1.5 ${
              isDay ? 'bg-[#F8FAFC]' : 'bg-[#0B1018]'
            }`}
          >
            <div
              className={`inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              <Waves className="h-3.5 w-3.5" />
              02 · Quiet Sealed Bubble
            </div>
            <p className={`text-[11px] leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
              A snug tip blocks room chatter and seals delicate focus pulses comfortably — zero loud
              volume needed.
            </p>
          </div>
          <div
            className={`swiss-bento-card rounded-2xl p-3.5 space-y-1.5 ${
              isDay ? 'bg-[#F8FAFC]' : 'bg-[#0B1018]'
            }`}
          >
            <div
              className={`inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              03 · Live Pulse Sensing
            </div>
            <p className={`text-[11px] leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
              Earbuds Pro avoid blurry Bluetooth compression and read pulse and tension live inside
              your ear.
            </p>
          </div>
        </div>

        {/* Lazy-Loaded 3D Exploded Hardware Preview */}
        <Suspense
          fallback={
            <div
              className={`rounded-2xl border p-4 text-center font-mono-tech text-[11px] ${
                isDay
                  ? 'border-slate-900/10 bg-[#F5F5F7] text-[#334155]'
                  : 'border-white/10 bg-[#0E141E] text-[#CBD5E1]'
              }`}
            >
              Loading 3D Hardware Assembly Stage...
            </div>
          }
        >
          <ExplodedEarbudsStage compact themeMode={themeMode} />
        </Suspense>

        {/* Hardware Lineup */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className={`font-semibold ${isDay ? 'text-[#0F172A]' : 'text-[#F5F5F7]'}`}>
              Upcoming Hardware Ecosystem · Select to Reserve Priority Access:
            </span>
            <span
              className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                isDay ? 'text-[#065F46]' : 'text-[#34D399]'
              }`}
            >
              Founding Waitlist
            </span>
          </div>

          <div className="space-y-2">
            {HARDWARE_LINEUP.map((item) => {
              const active = selectedProduct === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setSelectedProduct(item.code);
                    setReservedQueue(null);
                  }}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                    active
                      ? isDay
                        ? 'border-emerald-700/50 bg-[#EFFAF5] text-[#0F172A] ring-1 ring-emerald-700/15'
                        : 'border-emerald-400/65 bg-emerald-500/[0.09] text-[#F5F5F7]'
                      : isDay
                        ? 'border-slate-900/10 bg-[#F5F5F7] text-[#0F172A] hover:border-slate-900/25'
                        : 'border-white/10 bg-[#0E141E] text-[#CBD5E1] hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                          isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                        }`}
                      >
                        {item.series}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold ${
                          isDay
                            ? 'border-slate-900/12 bg-white text-[#334155]'
                            : 'border-white/12 bg-[#090D14] text-[#CBD5E1]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    {active && (
                      <span
                        className={`inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold ${
                          isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                        }`}
                      >
                        <Check className="h-3 w-3" /> Selected
                      </span>
                    )}
                  </div>
                  <div className={`mt-1 text-sm font-semibold ${isDay ? 'text-[#0F172A]' : 'text-white'}`}>
                    {item.name}
                  </div>
                  <div
                    className={`mt-0.5 font-mono-tech text-[10.5px] font-medium ${
                      isDay ? 'text-[#065F46]' : 'text-[#34D399]'
                    }`}
                  >
                    {item.specLine}
                  </div>
                  <p className={`mt-1 text-[11px] leading-relaxed ${isDay ? 'text-[#334155]' : 'text-[#94A3B8]'}`}>
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Waitlist Form */}
        {reservedQueue !== null ? (
          <div
            className={`animate-rise flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs ${
              isDay
                ? 'border-emerald-700/35 bg-[#E6F7F0] text-[#0F172A]'
                : 'border-emerald-400/45 bg-emerald-500/12 text-[#F5F5F7]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`h-5 w-5 shrink-0 ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}
              />
              <div>
                <div className="font-semibold">
                  Founding Batch Spot #{String(reservedQueue).padStart(4, '0')} Reserved
                </div>
                <div className={`text-[11px] ${isDay ? 'text-[#334155]' : 'text-[#CBD5E1]'}`}>
                  We&apos;ll notify <strong>{email.trim()}</strong> first when{' '}
                  {HARDWARE_LINEUP.find((h) => h.code === selectedProduct)?.name} opens for private
                  studio orders.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className={`space-y-2.5 border-t pt-3.5 ${
              isDay ? 'border-slate-900/10' : 'border-white/10'
            }`}
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email for Founding Batch early access..."
                className={`flex-1 rounded-full border px-4 py-3 text-xs focus:border-emerald-500 focus:outline-none ${
                  isDay
                    ? 'border-slate-900/18 bg-white text-[#0F172A] placeholder-slate-500'
                    : 'border-white/15 bg-[#0E141E] text-[#F5F5F7] placeholder-[#94A3B8]'
                }`}
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-aurora inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-semibold disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {submitting ? 'Reserving...' : 'Join Hardware Waitlist'}
              </button>
            </div>
            {error && (
              <p className={`text-xs font-medium ${isDay ? 'text-rose-700' : 'text-rose-300'}`}>
                {error}
              </p>
            )}
            <p className={`flex items-center gap-1.5 text-[10.5px] ${isDay ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
              <ShieldCheck
                className={`h-3.5 w-3.5 shrink-0 ${isDay ? 'text-[#065F46]' : 'text-[#34D399]'}`}
              />
              Zero spam — one private invite when Batch 01 acoustic units are ready. Until then, use
              your best sealed in-ear buds.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
