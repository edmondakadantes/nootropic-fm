import { Check, Compass } from 'lucide-react';
import type { TargetState } from '../../shared/types';

interface MindShiftFlightDeckProps {
  mode: 'preview' | 'live';
  plannedDurationMin: number;
  elapsedSec?: number;
  targetState: TargetState;
  hasIsoBridge?: boolean;
  isoBridgeStabilizeSec?: number;
  isoBridgeRampSec?: number;
  phase?: 'entry' | 'plateau' | 'landing';
  themeMode?: 'daylight' | 'night';
  compact?: boolean;
}

interface FlightStageInfo {
  id: 1 | 2 | 3;
  title: string;
  shortTitle: string;
  zenTitle: string;
  humanDetail: string;
}

function resolveStages(targetState: TargetState): FlightStageInfo[] {
  const isCalming = targetState === 'calm_reset' || targetState === 'sleep_winddown';

  return [
    {
      id: 1,
      title: 'Stage 1: State Capture & Bridge',
      shortTitle: 'State Capture & Bridge',
      zenTitle: 'Capture',
      humanDetail: isCalming
        ? 'Meets your nervous system gently right where it is and softens mental tension so your breath can settle.'
        : 'Matches your current mental pace first and clears scattered background noise without jarring your attention.',
    },
    {
      id: 2,
      title: 'Stage 2: Neural Glide',
      shortTitle: 'Neural Glide',
      zenTitle: 'Glide',
      humanDetail: isCalming
        ? 'Guides your mind smoothly down an unhurried ramp into calm, steady coherence.'
        : 'Steers your attention rhythm upward smoothly toward sharp, effortless momentum.',
    },
    {
      id: 3,
      title: 'Stage 3: Deep State Lock',
      shortTitle: 'Deep State Lock',
      zenTitle: 'Lock',
      humanDetail: isCalming
        ? 'Holds quiet, restorative stillness steady—then eases you back softly at the end.'
        : 'Holds your target focus zone steady without fatigue, then softens gently so you land clear.',
    },
  ];
}

export function MindShiftFlightDeck({
  mode,
  plannedDurationMin,
  elapsedSec = 0,
  targetState,
  hasIsoBridge = false,
  isoBridgeStabilizeSec = 180,
  isoBridgeRampSec = 60,
  phase = 'entry',
  themeMode = 'night',
  compact = false,
}: MindShiftFlightDeckProps) {
  const isDay = themeMode === 'daylight';
  const plannedSec = Math.max(60, plannedDurationMin * 60);
  const progressRatio = mode === 'preview' ? 0 : Math.min(1, Math.max(0, elapsedSec / plannedSec));

  // Synchronized directly with PsychoacousticEngine's real phase boundaries:
  // - Iso-Bridge: Stage 1 (stabilize ~3m) -> Stage 2 (smooth glide ~1m) -> Stage 3 (Deep State Lock)
  // - Standard:   Stage 1 (0..20s capture) -> Stage 2 (20..75s neural glide) -> Stage 3 (plateau & landing)
  const stage1EndSec = hasIsoBridge
    ? Math.min(plannedSec * 0.45, Math.max(30, isoBridgeStabilizeSec))
    : 20;
  const stage2EndSec = hasIsoBridge
    ? Math.min(plannedSec * 0.72, stage1EndSec + Math.max(15, isoBridgeRampSec))
    : 75;

  const activeStage: 1 | 2 | 3 =
    mode === 'preview'
      ? 1
      : phase === 'plateau' || phase === 'landing' || elapsedSec >= stage2EndSec
        ? 3
        : elapsedSec >= stage1EndSec
          ? 2
          : 1;

  const stages = resolveStages(targetState);
  const activeInfo = stages[activeStage - 1];

  const stageDurations = hasIsoBridge
    ? (() => {
        const entryMin = Math.max(1, Math.round(stage1EndSec / 60));
        const glideMin = Math.max(1, Math.round((stage2EndSec - stage1EndSec) / 60));
        const lockMin = Math.max(1, plannedDurationMin - entryMin - glideMin);
        return [`~${entryMin}m`, `~${glideMin}m`, `~${lockMin}m`];
      })()
    : ['~20s', '~55s', `~${Math.max(1, plannedDurationMin - 1)}m`];

  const progressPct = mode === 'preview' ? 8 : Math.max(4, Math.round(progressRatio * 100));

  if (compact) {
    return (
      <div
        data-testid="mind-shift-flight-deck"
        className="rounded-xl border border-white/10 bg-[#0B0C0E] px-3.5 py-2.5 text-[#F3F1EC] space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex min-w-0 items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] neural-accent-text">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate sm:hidden">{activeInfo.shortTitle}</span>
            <span className="hidden truncate sm:inline">{activeInfo.title}</span>
          </div>
          <span className="shrink-0 rounded-full border border-white/12 bg-[#141518] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#D4D4CE]">
            {Math.round(progressRatio * 100)}% · {activeStage}/3
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1">
          {stages.map((st) => {
            const isCurrent = activeStage === st.id;
            const isDone = activeStage > st.id;
            return (
              <div
                key={st.id}
                data-stage-state={isCurrent ? 'active' : isDone ? 'done' : 'upcoming'}
                className={`flex items-center gap-1 sm:gap-1.5 rounded-lg border px-1.5 sm:px-2 py-1 text-[10px] font-semibold ${
                  isCurrent
                    ? 'flight-deck-step-active'
                    : isDone
                      ? 'flight-deck-step-done'
                      : 'flight-deck-step-upcoming'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full font-mono-tech text-[8.5px] font-bold ${
                    isCurrent || isDone ? 'flight-deck-badge-active' : 'flight-deck-badge-idle'
                  }`}
                >
                  {isDone ? <Check className="h-2.5 w-2.5" /> : st.id}
                </span>
                <span className="truncate sm:hidden">{st.zenTitle}</span>
                <span className="hidden truncate sm:inline">{st.shortTitle}</span>
              </div>
            );
          })}
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: isDay
                ? 'linear-gradient(90deg, var(--neural-primary, #047857) 0%, var(--neural-secondary, #0284C7) 100%)'
                : 'linear-gradient(90deg, var(--neural-primary, #34D399) 0%, var(--neural-secondary, #22D3EE) 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="mind-shift-flight-deck"
      className="rounded-xl border border-white/10 bg-[#0B0C0E] p-3.5 sm:p-4 text-[#F3F1EC] transition-colors space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.13em] neural-accent-text">
          <Compass className="h-3.5 w-3.5" />
          <span>
            {mode === 'preview'
              ? 'Autopilot Mind-Shift Flight Plan · 3 Stages'
              : 'Autopilot Mind-Shift Flight Deck'}
          </span>
        </div>
        <span className="rounded-full border border-white/12 bg-[#141518] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#D4D4CE]">
          {mode === 'preview'
            ? `${plannedDurationMin} min Arc`
            : `${Math.round(progressRatio * 100)}% · Stage ${activeStage}/3`}
        </span>
      </div>

      {/* 3-Stage Flight Track */}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {stages.map((st, idx) => {
          const isCurrent = mode === 'live' && activeStage === st.id;
          const isDone = mode === 'live' && activeStage > st.id;
          const isPreviewFirst = mode === 'preview' && st.id === 1;
          const isLit = isCurrent || isPreviewFirst;

          return (
            <div
              key={st.id}
              data-stage-state={isCurrent ? 'active' : isDone ? 'done' : 'upcoming'}
              className={`rounded-lg border px-2.5 py-2 transition-all space-y-1 ${
                isLit
                  ? 'flight-deck-step-active'
                  : isDone
                    ? 'flight-deck-step-done'
                    : 'flight-deck-step-upcoming'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5">
                  {isDone ? (
                    <span className="flight-deck-badge-active flex h-4 w-4 shrink-0 items-center justify-center rounded-full">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  ) : (
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono-tech text-[9px] font-bold ${
                        isLit ? 'flight-deck-badge-active' : 'flight-deck-badge-idle'
                      }`}
                    >
                      {st.id}
                    </span>
                  )}
                  <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#8E8E88]">
                    Stage {st.id}
                  </span>
                </span>
                <span
                  className={`shrink-0 font-mono-tech text-[9.5px] ${
                    isLit ? 'font-bold neural-accent-text' : 'text-[#8E8E88]'
                  }`}
                >
                  {stageDurations[idx]}
                </span>
              </div>
              <div className="text-[11px] font-semibold leading-snug">
                {st.shortTitle}
              </div>
            </div>
          );
        })}
      </div>

      {/* Synchronized Spatial Progress Rail */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${progressPct}%`,
            background: isDay
              ? 'linear-gradient(90deg, var(--neural-primary, #047857) 0%, var(--neural-secondary, #0284C7) 100%)'
              : 'linear-gradient(90deg, var(--neural-primary, #34D399) 0%, var(--neural-secondary, #22D3EE) 100%)',
          }}
        />
      </div>

      {/* Plain-Language Brain State Readout */}
      <p className="text-[11.5px] leading-relaxed text-[#D4D4CE]">
        <strong className="neural-accent-text">
          {mode === 'preview' ? 'How your mind shifts:' : `Right now (${activeInfo.title}):`}
        </strong>{' '}
        {mode === 'preview'
          ? `Begins by matching your pace (${stages[0].shortTitle}), glides smoothly without effort (${stages[1].shortTitle}), and settles into ${stages[2].shortTitle}.`
          : activeInfo.humanDetail}
      </p>
    </div>
  );
}
