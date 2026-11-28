import { useId } from 'react';
import { getNeuralPalette, type FieldMood } from './AmbientField';

interface SonicOrbProps {
  mood?: FieldMood;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  themeMode?: 'daylight' | 'night';
}

/**
 * 2030 Neural-Acoustic OS Holographic Orbital Resonance Core.
 * Inspired by NootropicFM Earbuds Pro CNC orbital phase-rings:
 * dual concentric phase rings, cardinal telemetry ticks, adaptive neural harmonics,
 * and WCAG-safe monochrome/quartz readout.
 */
export function SonicOrb({
  mood = 'default',
  size = 'md',
  label,
  themeMode = 'night',
}: SonicOrbProps) {
  const uid = useId().replace(/:/g, '');
  const isDay = themeMode === 'daylight';
  const palette = getNeuralPalette(mood);
  const primary = isDay ? palette.dayPrimaryHex : palette.nightPrimaryHex;
  const secondary = isDay ? palette.daySecondaryHex : palette.nightSecondaryHex;
  const displayLabel = (label && label.trim()) || '48.0 KHZ · NEURAL OS';

  const coreSizeCls =
    size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <div
      style={
        isDay
          ? undefined
          : {
              boxShadow: `0 6px 22px -8px rgba(0,0,0,0.85), 0 0 24px -12px ${primary}55, inset 0 1px 0 rgba(255,255,255,0.12)`,
            }
      }
      className={`inline-flex max-w-full items-center gap-2.5 rounded-full border py-1 pl-1.5 pr-3 select-none transition-all duration-500 ${
        isDay
          ? 'border-slate-300/90 bg-white text-[#0F172A] shadow-[0_2px_10px_-3px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.95)]'
          : 'border-white/15 bg-[#0B0F18] text-[#E2E8F0]'
      }`}
    >
      {/* CNC Orbital Phase-Ring Holographic Core */}
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-full border ${coreSizeCls} ${
          isDay
            ? 'border-slate-300/90 bg-[#F1F5F9]'
            : 'border-white/15 bg-[#060911]'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`orb-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primary} />
              <stop offset="100%" stopColor={secondary} />
            </linearGradient>
            <radialGradient id={`orb-core-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={primary} stopOpacity={isDay ? '0.18' : '0.28'} />
              <stop offset="70%" stopColor={secondary} stopOpacity={isDay ? '0.05' : '0.10'} />
              <stop offset="100%" stopColor={secondary} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Holographic interior bloom */}
          <circle cx="18" cy="18" r="14" fill={`url(#orb-core-${uid})`} />

          {/* Outer CNC orbital calibration track + 4 cardinal ticks */}
          <circle
            cx="18"
            cy="18"
            r="15"
            stroke={isDay ? 'rgba(15, 23, 42, 0.16)' : 'rgba(148, 163, 184, 0.22)'}
            strokeWidth="0.9"
          />
          <path
            d="M18 1.5V4M18 32V34.5M1.5 18H4M32 18H34.5"
            stroke={primary}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Rotating broken phase-ring arc */}
          <g className="animate-orbit" style={{ transformOrigin: '18px 18px' }}>
            <circle
              cx="18"
              cy="18"
              r="11.5"
              stroke={`url(#orb-grad-${uid})`}
              strokeWidth="1.45"
              strokeDasharray="24 12 10 12"
              strokeLinecap="round"
            />
          </g>

          {/* Dual-harmonic holographic wave trace */}
          <path
            d="M 7.5 18 Q 11 12.5 14.5 18 T 21.5 18 T 28.5 18"
            stroke={primary}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 8.5 18 Q 12 22 15.5 18 T 22.5 18 T 27.5 18"
            stroke={secondary}
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
        </svg>
      </div>

      {/* Crisp Adaptive Telemetry Readout */}
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`truncate font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] ${
            isDay ? 'text-[#0F172A]' : 'text-[#E2E8F0]'
          }`}
        >
          {displayLabel}
        </span>
        <span
          className={`hidden sm:inline-flex shrink-0 rounded-full border px-1.5 py-0.5 font-mono-tech text-[8.5px] font-bold uppercase tracking-[0.12em] ${
            isDay
              ? 'border-slate-300 bg-[#F8FAFC]'
              : 'border-white/12 bg-[#111726]'
          }`}
          style={{ color: primary }}
        >
          {palette.tag}
        </span>
      </div>
    </div>
  );
}
