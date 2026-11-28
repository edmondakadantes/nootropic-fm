import { useEffect, useRef } from 'react';

export type FieldMood =
  | 'default'
  | 'flow'
  | 'focus'
  | 'creative'
  | 'calm'
  | 'sleep'
  | 'driving';

export interface NeuralMoodPalette {
  id: FieldMood;
  tag: string;
  nightPrimaryHex: string;
  nightSecondaryHex: string;
  nightPrimaryRgb: [number, number, number];
  nightSecondaryRgb: [number, number, number];
  dayPrimaryHex: string;
  daySecondaryHex: string;
  dayPrimaryRgb: [number, number, number];
  daySecondaryRgb: [number, number, number];
}

const NEURAL_PALETTES: Record<FieldMood, NeuralMoodPalette> = {
  default: {
    id: 'default',
    tag: 'NEURAL OS',
    nightPrimaryHex: '#34D399',
    nightSecondaryHex: '#22D3EE',
    nightPrimaryRgb: [52, 211, 153],
    nightSecondaryRgb: [34, 211, 238],
    dayPrimaryHex: '#047857',
    daySecondaryHex: '#0284C7',
    dayPrimaryRgb: [4, 120, 87],
    daySecondaryRgb: [2, 132, 199],
  },
  flow: {
    id: 'flow',
    tag: '6×40 FLOW',
    nightPrimaryHex: '#34D399',
    nightSecondaryHex: '#22D3EE',
    nightPrimaryRgb: [52, 211, 153],
    nightSecondaryRgb: [34, 211, 238],
    dayPrimaryHex: '#047857',
    daySecondaryHex: '#0284C7',
    dayPrimaryRgb: [4, 120, 87],
    daySecondaryRgb: [2, 132, 199],
  },
  focus: {
    id: 'focus',
    tag: 'ION BETA',
    nightPrimaryHex: '#38BDF8',
    nightSecondaryHex: '#3B82F6',
    nightPrimaryRgb: [56, 189, 248],
    nightSecondaryRgb: [59, 130, 246],
    dayPrimaryHex: '#0369A1',
    daySecondaryHex: '#1D4ED8',
    dayPrimaryRgb: [3, 105, 161],
    daySecondaryRgb: [29, 78, 216],
  },
  creative: {
    id: 'creative',
    tag: 'ALPHA AURORA',
    nightPrimaryHex: '#2DD4BF',
    nightSecondaryHex: '#818CF8',
    nightPrimaryRgb: [45, 212, 191],
    nightSecondaryRgb: [129, 140, 248],
    dayPrimaryHex: '#0F766E',
    daySecondaryHex: '#4338CA',
    dayPrimaryRgb: [15, 118, 110],
    daySecondaryRgb: [67, 56, 202],
  },
  calm: {
    id: 'calm',
    tag: 'HRV 0.10 HZ',
    nightPrimaryHex: '#A78BFA',
    nightSecondaryHex: '#6366F1',
    nightPrimaryRgb: [167, 139, 250],
    nightSecondaryRgb: [99, 102, 241],
    dayPrimaryHex: '#5B21B6',
    daySecondaryHex: '#4338CA',
    dayPrimaryRgb: [91, 33, 182],
    daySecondaryRgb: [67, 56, 202],
  },
  sleep: {
    id: 'sleep',
    tag: 'THETA DRIFT',
    nightPrimaryHex: '#A78BFA',
    nightSecondaryHex: '#4F46E5',
    nightPrimaryRgb: [167, 139, 250],
    nightSecondaryRgb: [79, 70, 229],
    dayPrimaryHex: '#5B21B6',
    daySecondaryHex: '#3730A3',
    dayPrimaryRgb: [91, 33, 182],
    daySecondaryRgb: [55, 48, 163],
  },
  driving: {
    id: 'driving',
    tag: 'SAPPHIRE SAFE',
    nightPrimaryHex: '#38BDF8',
    nightSecondaryHex: '#60A5FA',
    nightPrimaryRgb: [56, 189, 248],
    nightSecondaryRgb: [96, 165, 250],
    dayPrimaryHex: '#1D4ED8',
    daySecondaryHex: '#0369A1',
    dayPrimaryRgb: [29, 78, 216],
    daySecondaryRgb: [3, 105, 161],
  },
};

export function getNeuralPalette(mood: FieldMood = 'default'): NeuralMoodPalette {
  return NEURAL_PALETTES[mood] ?? NEURAL_PALETTES.default;
}

function lerpRgb(
  from: [number, number, number],
  to: [number, number, number],
  alpha: number
): [number, number, number] {
  return [
    from[0] + (to[0] - from[0]) * alpha,
    from[1] + (to[1] - from[1]) * alpha,
    from[2] + (to[2] - from[2]) * alpha,
  ];
}

function rgbStr(rgb: [number, number, number], a: number): string {
  return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${a})`;
}

interface AmbientFieldProps {
  mood?: FieldMood;
  activePulse?: boolean;
  themeMode?: 'daylight' | 'night';
}

/**
 * 2030 Neural-Acoustic OS Live Resonance Field:
 * - Adaptive Neural Chromatics synced to cognitive state (Flow / Focus / Creative / Calm-Sleep)
 * - Deep Space Obsidian (Night) or Optical Frosted Quartz (Daylight) radial atmospheric depth
 * - Subtle CNC orbital phase-ring watermark + 48px precision telemetry micro-grid
 * - Discrete coherent harmonic resonance waves when audio playback is active (0% idle RAF CPU drain)
 */
export function AmbientField({
  mood = 'default',
  activePulse = false,
  themeMode = 'night',
}: AmbientFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<FieldMood>(mood);
  const pulseRef = useRef<boolean>(activePulse);
  const themeRef = useRef<'daylight' | 'night'>(themeMode);

  const initialPalette = getNeuralPalette(mood);
  const initialIsDay = themeMode === 'daylight';
  const curPrimaryRef = useRef<[number, number, number]>(
    initialIsDay ? initialPalette.dayPrimaryRgb : initialPalette.nightPrimaryRgb
  );
  const curSecondaryRef = useRef<[number, number, number]>(
    initialIsDay ? initialPalette.daySecondaryRgb : initialPalette.nightSecondaryRgb
  );
  const syncVisualChangeRef = useRef<(() => void) | null>(null);

  moodRef.current = mood;
  pulseRef.current = activePulse;
  themeRef.current = themeMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let t = 0;
    let lastFrameTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const colorsConverged = (): boolean => {
      const isDay = themeRef.current === 'daylight';
      const targetPal = getNeuralPalette(moodRef.current);
      const tp = isDay ? targetPal.dayPrimaryRgb : targetPal.nightPrimaryRgb;
      const ts = isDay ? targetPal.daySecondaryRgb : targetPal.nightSecondaryRgb;
      const cp = curPrimaryRef.current;
      const cs = curSecondaryRef.current;
      return (
        Math.abs(cp[0] - tp[0]) < 1.0 &&
        Math.abs(cp[1] - tp[1]) < 1.0 &&
        Math.abs(cp[2] - tp[2]) < 1.0 &&
        Math.abs(cs[0] - ts[0]) < 1.0 &&
        Math.abs(cs[1] - ts[1]) < 1.0 &&
        Math.abs(cs[2] - ts[2]) < 1.0
      );
    };

    const drawFrame = (stepBlend = 1) => {
      ctx.clearRect(0, 0, width, height);

      const isDay = themeRef.current === 'daylight';
      const activeMood = moodRef.current;
      const targetPal = getNeuralPalette(activeMood);
      const targetPrimary = isDay ? targetPal.dayPrimaryRgb : targetPal.nightPrimaryRgb;
      const targetSecondary = isDay ? targetPal.daySecondaryRgb : targetPal.nightSecondaryRgb;

      curPrimaryRef.current =
        stepBlend >= 0.99
          ? targetPrimary
          : lerpRgb(curPrimaryRef.current, targetPrimary, stepBlend);
      curSecondaryRef.current =
        stepBlend >= 0.99
          ? targetSecondary
          : lerpRgb(curSecondaryRef.current, targetSecondary, stepBlend);

      const pRgb = curPrimaryRef.current;
      const sRgb = curSecondaryRef.current;

      // 1. Adaptive Zenith Atmospheric Wash (Deep Obsidian / Frosted Quartz)
      const zenith = ctx.createRadialGradient(
        width * 0.5,
        -height * 0.04,
        0,
        width * 0.5,
        height * 0.14,
        Math.max(width, height) * 0.72
      );
      zenith.addColorStop(
        0,
        isDay ? 'rgba(255, 255, 255, 0.85)' : rgbStr(pRgb, pulseRef.current ? 0.12 : 0.085)
      );
      zenith.addColorStop(0.38, rgbStr(sRgb, isDay ? 0.055 : pulseRef.current ? 0.07 : 0.045));
      zenith.addColorStop(1, isDay ? 'rgba(241, 245, 249, 0)' : 'rgba(7, 9, 15, 0)');
      ctx.fillStyle = zenith;
      ctx.fillRect(0, 0, width, height);

      // Subtle lower-right secondary sapphire depth bloom
      const nadir = ctx.createRadialGradient(
        width * 0.82,
        height * 0.92,
        0,
        width * 0.82,
        height * 0.92,
        Math.max(width, height) * 0.55
      );
      nadir.addColorStop(0, rgbStr(sRgb, isDay ? 0.04 : 0.055));
      nadir.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nadir;
      ctx.fillRect(0, 0, width, height);

      // 2. Fine 48px Telemetry Calibration Micro-Grid
      const spacing = 48;
      const dotColor = isDay ? 'rgba(15, 23, 42, 0.07)' : 'rgba(148, 163, 184, 0.05)';
      const tickColor = isDay ? 'rgba(15, 23, 42, 0.085)' : rgbStr(sRgb, 0.08);
      ctx.fillStyle = dotColor;
      ctx.strokeStyle = tickColor;
      ctx.lineWidth = 1;
      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
          if (((Math.round(x / spacing) + Math.round(y / spacing)) & 3) === 0) {
            ctx.beginPath();
            ctx.moveTo(x - 3, y);
            ctx.lineTo(x + 3, y);
            ctx.moveTo(x, y - 3);
            ctx.lineTo(x, y + 3);
            ctx.stroke();
          }
        }
      }

      // 3. Earbuds Pro CNC Orbital Phase-Ring Telemetry Geometry (subtle upper horizon watermark)
      const orbCx = width * 0.5;
      const orbCy = Math.max(180, height * 0.25);
      const baseR = Math.min(width, height) * (width < 640 ? 0.36 : 0.28);
      const rot = pulseRef.current && !prefersReduced ? t * 0.14 : 0;

      ctx.save();
      ctx.strokeStyle = rgbStr(sRgb, isDay ? 0.085 : pulseRef.current ? 0.105 : 0.06);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(orbCx, orbCy, baseR, rot, rot + Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = rgbStr(pRgb, isDay ? 0.075 : pulseRef.current ? 0.12 : 0.065);
      ctx.beginPath();
      ctx.arc(orbCx, orbCy, baseR * 0.72, -rot * 1.3, -rot * 1.3 + Math.PI * 1.45);
      ctx.stroke();

      // 4 cardinal orbital alignment micro-ticks
      ctx.strokeStyle = rgbStr(pRgb, 0.13);
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 2 + rot * 0.5;
        const rIn = baseR - 5;
        const rOut = baseR + 5;
        ctx.beginPath();
        ctx.moveTo(orbCx + Math.cos(ang) * rIn, orbCy + Math.sin(ang) * rIn);
        ctx.lineTo(orbCx + Math.cos(ang) * rOut, orbCy + Math.sin(ang) * rOut);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Coherent Dual-Harmonic Resonance Waves (mood-tuned spatial cadence; animated only on pulse or transition)
      const yBase = height * 0.28;
      const waveAlphaPrimary = pulseRef.current ? (isDay ? 0.2 : 0.16) : isDay ? 0.075 : 0.055;
      const waveAlphaSecondary = pulseRef.current ? (isDay ? 0.13 : 0.1) : isDay ? 0.05 : 0.038;
      const isCalmOrSleep = activeMood === 'calm' || activeMood === 'sleep';
      const isFocusOrDriving = activeMood === 'focus' || activeMood === 'driving';
      const kPrimary = isCalmOrSleep ? 0.0031 : isFocusOrDriving ? 0.0056 : 0.0046;
      const kSecondary = isCalmOrSleep ? 0.0026 : isFocusOrDriving ? 0.0046 : 0.0038;
      const amp1 = pulseRef.current && !prefersReduced ? (isCalmOrSleep ? 13 : 17) : 7;
      const amp2 = pulseRef.current && !prefersReduced ? (isCalmOrSleep ? 8.5 : 11) : 4.5;
      const stepX = width < 640 ? 12 : 10;

      const grad1 = ctx.createLinearGradient(0, 0, width, 0);
      grad1.addColorStop(0, rgbStr(pRgb, 0));
      grad1.addColorStop(0.22, rgbStr(pRgb, waveAlphaPrimary));
      grad1.addColorStop(0.5, rgbStr(sRgb, waveAlphaPrimary));
      grad1.addColorStop(0.78, rgbStr(pRgb, waveAlphaPrimary));
      grad1.addColorStop(1, rgbStr(pRgb, 0));

      ctx.strokeStyle = grad1;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX) {
        const y =
          yBase +
          Math.sin(x * kPrimary + t) * amp1 +
          Math.sin(x * (kPrimary * 2.35) - t * 0.65) * (amp1 * 0.22);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const grad2 = ctx.createLinearGradient(0, 0, width, 0);
      grad2.addColorStop(0, rgbStr(sRgb, 0));
      grad2.addColorStop(0.28, rgbStr(sRgb, waveAlphaSecondary));
      grad2.addColorStop(0.72, rgbStr(pRgb, waveAlphaSecondary));
      grad2.addColorStop(1, rgbStr(sRgb, 0));

      ctx.strokeStyle = grad2;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX) {
        const y = yBase + 6 + Math.cos(x * kSecondary - t * 0.85) * amp2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      const needsPulse = pulseRef.current && !prefersReduced;
      const needsBlend = !colorsConverged() && !prefersReduced;
      if (!needsPulse && !needsBlend) {
        drawFrame(1);
        return;
      }
      // Cap redraws to ~30fps for minimal CPU & battery footprint
      if (now - lastFrameTime >= 32) {
        lastFrameTime = now;
        if (needsPulse) {
          t += 0.032;
        }
        drawFrame(needsPulse ? 0.1 : 0.18);
        if (!needsPulse && colorsConverged()) {
          drawFrame(1);
          return;
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    const kickLoop = () => {
      if (prefersReduced) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawFrame(1);
        return;
      }
      if (!pulseRef.current && colorsConverged()) {
        drawFrame(1);
        return;
      }
      if (!rafId) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const onResize = () => {
      resize();
      drawFrame(1);
    };

    syncVisualChangeRef.current = kickLoop;
    resize();
    drawFrame(1);
    if (pulseRef.current && !prefersReduced) {
      kickLoop();
    }
    window.addEventListener('resize', onResize);

    return () => {
      syncVisualChangeRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    syncVisualChangeRef.current?.();
  }, [activePulse, mood, themeMode]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
