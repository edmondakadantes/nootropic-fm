import { useEffect, useRef, useState } from 'react';
import type { PsychoacousticEngine } from '../audio/PsychoacousticEngine';
import { getNeuralPalette, type FieldMood } from './AmbientField';

export type VisualizerMode = 'cymatic' | 'spectrum';

interface NeuralVisualizerProps {
  engine: PsychoacousticEngine;
  isPlaying: boolean;
  safetyMode: boolean;
  modulationHz: number;
  themeMode?: 'daylight' | 'night';
  mood?: FieldMood;
  isCalmSession?: boolean;
  elapsedSec?: number;
  hrvBreathPhase?: 'inhale' | 'exhale' | null;
  hrvBreathProgress?: number;
  defaultMode?: VisualizerMode;
  variant?: 'studio' | 'zen';
}

const BAND_COUNT = 36;

/**
 * Dual-Mode Live Spatial Visualizer (Apple Vision Pro × Teenage Engineering):
 * 1) Cymatic Orb: 60fps harmonic Chladni/interference mandala driven by real Web Audio FFT bins
 *    and modulationHz, with a subtle 5s In / 5s Out coherent breathing halo on calming sessions
 *    and static accessible geometry under `prefers-reduced-motion: reduce`.
 * 2) Studio Spectrum: 36-band calibrated dB analyzer (-6 / -18 / -36 dB) with ballistic decay
 *    and peak-hold caps.
 */
export function NeuralVisualizer({
  engine,
  isPlaying,
  safetyMode,
  modulationHz,
  themeMode = 'night',
  mood = 'default',
  isCalmSession = false,
  elapsedSec = 0,
  hrvBreathPhase = null,
  hrvBreathProgress = 0,
  defaultMode = 'cymatic',
  variant = 'studio',
}: NeuralVisualizerProps) {
  const [vizMode, setVizMode] = useState<VisualizerMode>(defaultMode);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const redrawRef = useRef<() => void>(() => {});
  const elapsedAnchorRef = useRef({
    sec: elapsedSec,
    playing: isPlaying,
    atMs: typeof performance !== 'undefined' ? performance.now() : 0,
  });
  if (
    elapsedAnchorRef.current.sec !== elapsedSec ||
    elapsedAnchorRef.current.playing !== isPlaying
  ) {
    elapsedAnchorRef.current = {
      sec: elapsedSec,
      playing: isPlaying,
      atMs: typeof performance !== 'undefined' ? performance.now() : 0,
    };
  }
  const liveRef = useRef({
    themeMode,
    mood,
    isCalmSession,
    elapsedSec,
    hrvBreathPhase,
    hrvBreathProgress,
    safetyMode,
    modulationHz,
    isPlaying,
    vizMode,
    variant,
  });
  liveRef.current = {
    themeMode,
    mood,
    isCalmSession,
    elapsedSec,
    hrvBreathPhase,
    hrvBreathProgress,
    safetyMode,
    modulationHz,
    isPlaying,
    vizMode,
    variant,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);
    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };
    motionQuery?.addEventListener?.('change', onMotionChange);

    const freqData = new Uint8Array(128);
    const bandLevels = new Float32Array(BAND_COUNT);
    const peakCaps = new Float32Array(BAND_COUNT);
    const peakHoldTicks = new Uint8Array(BAND_COUNT);

    let smoothBass = 0;
    let smoothMid = 0;
    let smoothHigh = 0;
    let cymaticPhase = 0;
    let lastFrameMs = performance.now();
    let rafId = 0;

    const drawSpectrum = (
      width: number,
      height: number,
      isDay: boolean,
      playing: boolean,
      isSafety: boolean,
      modHz: number
    ): boolean => {
      ctx.fillStyle = isDay ? '#F4F8FB' : '#070809';
      ctx.fillRect(0, 0, width, height);

      const padLeft = 36;
      const padRight = 12;
      const padTop = 24;
      const padBottom = 8;
      const plotW = Math.max(120, width - padLeft - padRight);
      const plotH = Math.max(52, height - padTop - padBottom);

      const dbMarks = [
        { label: '-6', norm: 0.85 },
        { label: '-18', norm: 0.55 },
        { label: '-36', norm: 0.25 },
      ];
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (const mark of dbMarks) {
        const y = Math.round(padTop + plotH * (1 - mark.norm)) + 0.5;
        ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.10)' : 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();

        ctx.fillStyle = isDay ? '#475569' : 'rgba(163, 163, 158, 0.65)';
        ctx.fillText(mark.label, padLeft - 6, y);
      }

      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop + plotH + 0.5);
      ctx.lineTo(padLeft + plotW, padTop + plotH + 0.5);
      ctx.stroke();

      const hasAudio = !prefersReducedMotion && playing && engine.getFrequencyData(freqData);
      const slotW = plotW / BAND_COUNT;
      const barW = Math.max(2, Math.floor(slotW * 0.68));
      const offsetX = Math.floor((slotW - barW) / 2);

      let anyMoving = !prefersReducedMotion && playing;

      for (let b = 0; b < BAND_COUNT; b++) {
        const normBand = b / (BAND_COUNT - 1);
        const rawIdx = Math.min(63, Math.floor(Math.pow(normBand, 1.35) * 63));
        const nextIdx = Math.min(63, Math.floor(Math.pow((b + 1) / BAND_COUNT, 1.35) * 63));
        let target = 0;
        if (hasAudio) {
          let sum = 0;
          let count = 0;
          for (let k = rawIdx; k <= Math.max(rawIdx, nextIdx); k++) {
            sum += freqData[k];
            count++;
          }
          target = Math.min(1, sum / (Math.max(1, count) * 235));
        }

        if (prefersReducedMotion) {
          bandLevels[b] = 0;
          peakCaps[b] = 0;
          peakHoldTicks[b] = 0;
        } else if (target >= bandLevels[b]) {
          bandLevels[b] = bandLevels[b] + (target - bandLevels[b]) * 0.45;
        } else {
          bandLevels[b] = bandLevels[b] * 0.86;
          if (bandLevels[b] < 0.004) bandLevels[b] = 0;
        }

        if (!prefersReducedMotion) {
          if (bandLevels[b] >= peakCaps[b]) {
            peakCaps[b] = bandLevels[b];
            peakHoldTicks[b] = 18;
          } else if (peakHoldTicks[b] > 0) {
            peakHoldTicks[b]--;
          } else {
            peakCaps[b] = Math.max(bandLevels[b], peakCaps[b] * 0.91);
            if (peakCaps[b] < 0.004) peakCaps[b] = 0;
          }

          if (bandLevels[b] > 0.004 || peakCaps[b] > 0.004) {
            anyMoving = true;
          }
        }

        const x = Math.round(padLeft + b * slotW + offsetX);
        const levelH = Math.max(!prefersReducedMotion && playing ? 2 : 0, Math.round(bandLevels[b] * plotH));

        if (levelH > 0) {
          const yTop = padTop + plotH - levelH;
          const segH = 3;
          const gap = 1;
          for (let sy = padTop + plotH - segH; sy >= yTop; sy -= segH + gap) {
            const heightNorm = (padTop + plotH - sy) / plotH;
            if (isSafety) {
              ctx.fillStyle = isDay
                ? heightNorm > 0.84
                  ? '#1E40AF'
                  : 'rgba(29, 78, 216, 0.84)'
                : heightNorm > 0.84
                  ? '#F59E0B'
                  : 'rgba(245, 158, 11, 0.82)';
            } else if (isDay) {
              ctx.fillStyle =
                heightNorm > 0.84
                  ? '#0369A1'
                  : heightNorm > 0.62
                    ? '#047857'
                    : 'rgba(4, 120, 87, 0.76)';
            } else {
              ctx.fillStyle =
                heightNorm > 0.84
                  ? '#F59E0B'
                  : heightNorm > 0.65
                    ? 'rgba(52, 211, 153, 0.95)'
                    : 'rgba(52, 211, 153, 0.68)';
            }
            ctx.fillRect(x, sy, barW, segH);
          }
        } else {
          ctx.fillStyle = isDay ? 'rgba(15, 23, 42, 0.28)' : 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(x, padTop + plotH - 1, barW, 1);
        }

        if (peakCaps[b] > 0.015) {
          const peakY = Math.round(padTop + plotH - peakCaps[b] * plotH);
          ctx.fillStyle = isDay ? '#0F172A' : '#F3F1EC';
          ctx.fillRect(x, Math.max(padTop, peakY - 2), barW, 2);
        }
      }

      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = isDay ? '#0F172A' : 'rgba(203, 213, 225, 0.88)';
      ctx.fillText('SPECTRUM ANALYZER · 3-BAND LR4', 12, 8);

      ctx.textAlign = 'right';
      ctx.fillStyle = playing
        ? isSafety
          ? isDay
            ? '#1E40AF'
            : '#F59E0B'
          : isDay
            ? '#047857'
            : '#34D399'
        : isDay
          ? '#475569'
          : 'rgba(148, 163, 184, 0.78)';
      const statusText =
        modHz > 0
          ? `${modHz} HZ · ${playing ? 'ACTIVE' : 'STANDBY'}`
          : playing
            ? 'ACTIVE'
            : 'STANDBY';
      ctx.fillText(statusText, width - 12, 8);

      return anyMoving;
    };

    const drawCymatic = (
      nowMs: number,
      width: number,
      height: number,
      isDay: boolean,
      playing: boolean,
      isSafety: boolean,
      modHz: number,
      curMood: FieldMood,
      calmSession: boolean
    ): boolean => {
      const dtSec = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      // Crisp Daylight quartz surface (#F4F8FB -> r:244, g:248, b:251) or Deep Obsidian (#05080C)
      ctx.fillStyle = isDay ? '#F4F8FB' : '#05080C';
      ctx.fillRect(0, 0, width, height);

      const palette = getNeuralPalette(curMood);
      const primaryRgb = isSafety
        ? isDay
          ? ([29, 78, 216] as [number, number, number])
          : ([245, 158, 11] as [number, number, number])
        : isDay
          ? palette.dayPrimaryRgb
          : palette.nightPrimaryRgb;
      const secondaryRgb = isSafety
        ? isDay
          ? ([3, 105, 161] as [number, number, number])
          : ([251, 191, 36] as [number, number, number])
        : isDay
          ? palette.daySecondaryRgb
          : palette.nightSecondaryRgb;

      const rgb = (c: [number, number, number], a: number) =>
        `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

      // Sample real FFT energy across low/mid/high spectral bins (frozen at rest when reduced motion is active)
      const hasAudio = !prefersReducedMotion && playing && engine.getFrequencyData(freqData);
      let targetBass = 0;
      let targetMid = 0;
      let targetHigh = 0;
      if (hasAudio) {
        for (let i = 0; i < 8; i++) targetBass += freqData[i];
        for (let i = 8; i < 28; i++) targetMid += freqData[i];
        for (let i = 28; i < 64; i++) targetHigh += freqData[i];
        targetBass = Math.min(1, targetBass / (8 * 210));
        targetMid = Math.min(1, targetMid / (20 * 195));
        targetHigh = Math.min(1, targetHigh / (36 * 115));
      }

      if (prefersReducedMotion) {
        smoothBass = 0;
        smoothMid = 0;
        smoothHigh = 0;
      } else {
        const attack = 0.28;
        const release = 0.88;
        smoothBass =
          targetBass > smoothBass
            ? smoothBass + (targetBass - smoothBass) * attack
            : smoothBass * release;
        smoothMid =
          targetMid > smoothMid
            ? smoothMid + (targetMid - smoothMid) * attack
            : smoothMid * release;
        smoothHigh =
          targetHigh > smoothHigh
            ? smoothHigh + (targetHigh - smoothHigh) * attack
            : smoothHigh * release;

        if (smoothBass < 0.002) smoothBass = 0;
        if (smoothMid < 0.002) smoothMid = 0;
        if (smoothHigh < 0.002) smoothHigh = 0;
      }

      if (!prefersReducedMotion && playing) {
        const angularVel = 0.55 + Math.min(3.6, Math.max(0.25, modHz * 0.14));
        cymaticPhase += dtSec * angularVel;
      }

      const cx = width * 0.5;
      const cy = height * 0.53;
      const maxR = Math.min(width, height) * (variant === 'zen' ? 0.40 : 0.36);

      // Coherent 5s In / 5s Out optical breathing guide synced to PsychoacousticEngine's session clock
      let breathProgress = 0.5;
      let breathIsInhale = true;
      if (calmSession) {
        const anchor = elapsedAnchorRef.current;
        const liveElapsedSec =
          playing && !prefersReducedMotion
            ? anchor.sec + Math.min(0.99, Math.max(0, (nowMs - anchor.atMs) / 1000))
            : anchor.sec;
        const cycleSec = liveElapsedSec % 10;
        const halfSec = liveElapsedSec % 5;
        const curHrvPhase = liveRef.current.hrvBreathPhase;
        breathIsInhale = curHrvPhase ? curHrvPhase === 'inhale' : cycleSec < 5;
        if (prefersReducedMotion || !playing) {
          breathProgress = 0.55;
        } else {
          const phaseNorm = breathIsInhale
            ? Math.min(1, Math.max(0, halfSec / 5))
            : Math.min(1, Math.max(0, 1 - halfSec / 5));
          breathProgress = 0.5 - 0.5 * Math.cos(Math.PI * phaseNorm);
        }
      }

      // Soft radial core glow
      const glowRadius = maxR * (1.28 + smoothBass * 0.22);
      const aura = ctx.createRadialGradient(cx, cy, maxR * 0.08, cx, cy, glowRadius);
      aura.addColorStop(0, rgb(primaryRgb, isDay ? 0.12 + smoothMid * 0.08 : 0.22 + smoothMid * 0.16));
      aura.addColorStop(0.55, rgb(secondaryRgb, isDay ? 0.05 : 0.09));
      aura.addColorStop(1, rgb(secondaryRgb, 0));
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // CNC Orbital Reticle Rings & 4 Cardinal Ticks
      ctx.strokeStyle = isDay ? 'rgba(15, 23, 42, 0.12)' : 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 1.04, 0, Math.PI * 2);
      ctx.stroke();

      const tickLen = 4;
      ctx.strokeStyle = rgb(primaryRgb, isDay ? 0.45 : 0.55);
      for (let t = 0; t < 4; t++) {
        const a = (t * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (maxR * 1.04 - tickLen), cy + Math.sin(a) * (maxR * 1.04 - tickLen));
        ctx.lineTo(cx + Math.cos(a) * (maxR * 1.04 + tickLen), cy + Math.sin(a) * (maxR * 1.04 + tickLen));
        ctx.stroke();
      }

      // Optional 5s In / 5s Out Coherent Breathing Halo
      if (calmSession) {
        const breathR = maxR * (0.72 + breathProgress * 0.30);
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = rgb(secondaryRgb, isDay ? 0.55 : 0.65);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, breathR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3 Concentric Cymatic Harmonic Interference Loops
      const lobesPrimary = modHz >= 14 ? 8 : modHz >= 9 ? 6 : 5;
      const lobesSecondary = lobesPrimary * 2;
      const steps = 160;
      const ringSpecs = [
        {
          scale: 0.84,
          ampA: 0.08 + smoothBass * 0.14,
          ampB: 0.04 + smoothMid * 0.09,
          color: primaryRgb,
          alpha: isDay ? 0.88 : 0.92,
          lineWidth: variant === 'zen' ? 2.1 : 1.7,
          phaseMul: 1,
        },
        {
          scale: 0.62,
          ampA: 0.09 + smoothMid * 0.14,
          ampB: 0.05 + smoothHigh * 0.1,
          color: secondaryRgb,
          alpha: isDay ? 0.78 : 0.84,
          lineWidth: variant === 'zen' ? 1.7 : 1.35,
          phaseMul: -1.35,
        },
        {
          scale: 0.38,
          ampA: 0.1 + smoothHigh * 0.15,
          ampB: 0.04 + smoothBass * 0.08,
          color: primaryRgb,
          alpha: isDay ? 0.65 : 0.74,
          lineWidth: 1.2,
          phaseMul: 1.85,
        },
      ];

      for (const ring of ringSpecs) {
        const breathMod = calmSession ? 0.92 + breathProgress * 0.12 : 1;
        const baseR = maxR * ring.scale * breathMod;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const wave1 = Math.cos(lobesPrimary * theta + cymaticPhase * ring.phaseMul) * ring.ampA;
          const wave2 = Math.sin(lobesSecondary * theta - cymaticPhase * ring.phaseMul * 0.7) * ring.ampB;
          const r = baseR * (1 + wave1 + wave2);
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = rgb(ring.color, ring.alpha);
        ctx.lineWidth = ring.lineWidth;
        ctx.stroke();
      }

      // Standing-wave Chladni nodal sparkles along outer harmonic ring
      const nodeCount = lobesPrimary * 2;
      for (let n = 0; n < nodeCount; n++) {
        const a = (n / nodeCount) * Math.PI * 2 + cymaticPhase * 0.25;
        const r = maxR * (0.94 + smoothBass * 0.06);
        const nx = cx + Math.cos(a) * r;
        const ny = cy + Math.sin(a) * r;
        ctx.fillStyle = rgb(n % 2 === 0 ? primaryRgb : secondaryRgb, isDay ? 0.78 : 0.85);
        ctx.beginPath();
        ctx.arc(nx, ny, variant === 'zen' ? 2.4 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Center core dot
      ctx.fillStyle = rgb(primaryRgb, isDay ? 0.9 : 0.95);
      ctx.beginPath();
      ctx.arc(cx, cy, variant === 'zen' ? 4.2 + smoothBass * 2.5 : 3 + smoothBass * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Instrument Header Readouts
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = isDay ? '#0F172A' : 'rgba(203, 213, 225, 0.9)';
      ctx.fillText(width < 340 ? 'CYMATIC FIELD' : 'CYMATIC RESONANCE FIELD', 12, 8);

      ctx.textAlign = 'right';
      ctx.fillStyle = playing
        ? rgb(primaryRgb, 1)
        : isDay
          ? '#475569'
          : 'rgba(148, 163, 184, 0.78)';
      const rightLabel = calmSession
        ? playing && !prefersReducedMotion
          ? `${breathIsInhale ? 'INHALE 5S' : 'EXHALE 5S'} · ${modHz} HZ`
          : `5S IN / 5S OUT · ${modHz} HZ`
        : modHz > 0
          ? `${modHz} HZ · ${playing ? 'LIVE FFT' : 'STANDBY'}`
          : playing
            ? 'LIVE FFT'
            : 'STANDBY';
      ctx.fillText(rightLabel, width - 12, 8);

      return playing && !prefersReducedMotion;
    };

    const draw = (nowMs: number) => {
      prefersReducedMotion = Boolean(motionQuery?.matches);
      const {
        themeMode: curTheme,
        mood: curMood,
        isCalmSession: calmSess,
        safetyMode: isSafety,
        modulationHz: modHz,
        isPlaying: playing,
        vizMode: mode,
        variant: curVariant,
      } = liveRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(200, Math.round(rect.width));
      const minH = curVariant === 'zen' ? 220 : 104;
      const height = Math.max(minH, Math.round(rect.height));
      const domTheme =
        typeof document !== 'undefined'
          ? document.documentElement.getAttribute('data-theme')
          : null;
      const isDay = domTheme ? domTheme === 'daylight' : curTheme === 'daylight';

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const keepLooping =
        mode === 'cymatic'
          ? drawCymatic(nowMs, width, height, isDay, playing, isSafety, modHz, curMood, calmSess)
          : drawSpectrum(width, height, isDay, playing, isSafety, modHz);

      ctx.restore();

      if (!prefersReducedMotion && (keepLooping || playing || smoothBass > 0.005)) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const scheduleRedraw = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };
    redrawRef.current = scheduleRedraw;

    const themeObserver =
      typeof MutationObserver !== 'undefined' && typeof document !== 'undefined'
        ? new MutationObserver(scheduleRedraw)
        : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    rafId = requestAnimationFrame(draw);
    return () => {
      redrawRef.current = () => {};
      cancelAnimationFrame(rafId);
      themeObserver?.disconnect();
      motionQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, [engine]);

  useEffect(() => {
    redrawRef.current();
  }, [isPlaying, safetyMode, modulationHz, themeMode, mood, isCalmSession, vizMode, variant]);

  const isDay =
    themeMode === 'daylight' ||
    (typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'daylight');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E8E88]">
          {vizMode === 'cymatic' ? '60fps Resonance Mandala' : '36-Band dB Analyzer'}
        </span>
        <div
          role="group"
          aria-label="Visualizer mode"
          className="inline-flex rounded-lg border border-white/12 bg-[#0B0C0E] p-0.5 text-[10.5px] font-semibold"
        >
          <button
            type="button"
            data-testid="viz-mode-cymatic"
            aria-pressed={vizMode === 'cymatic'}
            onClick={() => setVizMode('cymatic')}
            className={`rounded-md px-2.5 py-1 transition ${
              vizMode === 'cymatic'
                ? 'bg-[#22252A] text-[#F3F1EC]'
                : 'viz-switcher-idle'
            }`}
          >
            Cymatic Orb
          </button>
          <button
            type="button"
            data-testid="viz-mode-spectrum"
            aria-pressed={vizMode === 'spectrum'}
            onClick={() => setVizMode('spectrum')}
            className={`rounded-md px-2.5 py-1 transition ${
              vizMode === 'spectrum'
                ? 'bg-[#22252A] text-[#F3F1EC]'
                : 'viz-switcher-idle'
            }`}
          >
            Studio Spectrum
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        data-viz-mode={vizMode}
        data-breath-phase={
          isCalmSession
            ? (hrvBreathPhase ?? ((elapsedSec % 10) < 5 ? 'inhale' : 'exhale'))
            : 'none'
        }
        className={`${
          variant === 'zen' ? 'h-56 sm:h-72' : 'h-28 sm:h-32'
        } w-full rounded-xl border ${
          isDay
            ? 'border-slate-200 bg-[#F4F8FB]'
            : vizMode === 'cymatic'
              ? 'border-white/10 bg-[#05080C]'
              : 'border-white/10 bg-[#070809]'
        }`}
        aria-label={
          vizMode === 'cymatic'
            ? 'Live 60fps Cymatic resonance mandala'
            : 'Live 36-band studio spectrum and peak-hold analyzer'
        }
      />
    </div>
  );
}
