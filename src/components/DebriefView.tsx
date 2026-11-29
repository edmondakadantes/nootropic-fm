import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Crown,
  FlaskConical,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import type {
  AcousticParams,
  CurrentState,
  EnergyTier,
  LiveAdjustment,
  OutputDevice,
  PersonalNeuralMemory,
  ResolvedGenre,
  SessionEnvironment,
  TargetState,
  UserProfile,
  WorkedRating,
} from '../../shared/types';
import { api, saveStoredProfileAuth } from '../lib/api';
import { ReferralPanel } from './ReferralPanel';
import {
  computeDisclosurePrompts,
  dismissDisclosurePrompt,
  recordCompletedLocalSession,
} from '../lib/disclosureScheduler';
import { isNativePlayStoreApp } from '../lib/platform';
import {
  NeuralFingerprintSigil,
  sharePublicNeuralFingerprint,
} from './NeuralFingerprintPass';
import { PvtBenchmarkModal } from './PvtBenchmarkModal';
import { SonicOrb } from './SonicOrb';

export interface DebriefLearningUpdate {
  sessionId?: string;
  armId?: string;
  armName: string;
  cohortKey?: string;
  cohortLabel: string;
  delta: number;
  reward: number;
  cohortSuccessRatePct: number;
  cohortTrials: number;
  profileSuccessRatePct: number;
  profileTrials: number;
  wasControlTrial: boolean;
  preferredModMult: number;
  neuralMemory?: PersonalNeuralMemory;
  learnedGenre?: ResolvedGenre;
  learnedGenreLabel?: string;
  learnedGenreFitPct?: number;
}

interface DebriefViewProps {
  sessionId: string;
  armName: string;
  cohortLabel: string;
  baselineScore: number;
  plannedDurationMin: number;
  actualDurationSec: number;
  liveAdjustments: LiveAdjustment[];
  ephemeralMode?: boolean;
  pvtPreMs?: number | null;
  pvtLapsesPre?: number | null;
  pvtPreInvRt?: number | null;
  pvtTrialCount?: number | null;
  tappingCvPct?: number | null;
  tappingMeanItiMs?: number | null;
  hrvRmssdMs?: number | null;
  hrvLfRatio?: number | null;
  activeTrackKey?: string | null;
  studySpecId?: string;
  studyTitle?: string;
  entrainmentType?: string;
  frequencyHz?: number;
  startStateLabel?: string;
  targetStateLabel?: string;
  profile?: UserProfile | null;
  syncCode?: string | null;
  isPro?: boolean;
  freeQuotaReached?: boolean;
  themeMode?: 'daylight' | 'night';
  foundingBetaActive?: boolean;
  claimSnapshot?: {
    currentState: CurrentState;
    targetState: TargetState;
    environment: SessionEnvironment;
    device: OutputDevice;
    armId: string;
    musicGenre: string;
    energyTier: EnergyTier;
    acousticParams: AcousticParams;
    citedStudyIds: string[];
  } | null;
  onProfileClaimed?: (claimed: {
    profile: UserProfile;
    profileToken: string;
    syncCode: string;
    sessionId: string;
  }) => void;
  onUpgradePro?: () => void;
  onOpenOnboarding?: () => void;
  onUnlockShareBonus?: () => void;
  onLearningApplied?: (update: DebriefLearningUpdate) => void;
  onStartNew: () => void;
  onViewInsights: () => void;
}

const FEEDBACK_WHISPERS = [
  'Kept me locked in',
  'Warm & pleasant',
  'Calmed my mind quickly',
  'Loved the music style',
  'Safe & clear in traffic',
  'Wanted stronger focus',
  'Too monotonous',
  'A bit too intense',
  'Modulation felt distracting',
  'Try a different music style',
];

function formatFlightDuration(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  if (safe < 60) return `${safe}s`;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return s > 0 && m < 10 ? `${m}m ${s}s` : `${m} min`;
}

function MindShiftFlightLogCard({
  startLabel,
  targetLabel,
  armName,
  frequencyHz,
  actualDurationSec,
  plannedDurationMin,
  baselineScore,
  postScore,
  pvtPreMs,
  pvtPostMs,
  pvtDeltaMs,
  onShareFingerprint,
  sharingCard,
  shareNote,
}: {
  startLabel: string;
  targetLabel: string;
  armName: string;
  frequencyHz?: number;
  actualDurationSec: number;
  plannedDurationMin: number;
  baselineScore: number;
  postScore: number;
  pvtPreMs: number | null;
  pvtPostMs: number | null;
  pvtDeltaMs: number | null;
  themeMode?: 'daylight' | 'night';
  onShareFingerprint?: () => void;
  sharingCard?: boolean;
  shareNote?: string | null;
}) {
  const shiftDelta = postScore - baselineScore;
  const hasHzInName =
    typeof frequencyHz === 'number' &&
    new RegExp(`\\b${frequencyHz}\\s*hz\\b`, 'i').test(armName);
  const pvtLabel =
    pvtDeltaMs !== null
      ? `${pvtPreMs} → ${pvtPostMs} ms (${pvtDeltaMs < 0 ? `${Math.abs(pvtDeltaMs)} ms faster` : pvtDeltaMs === 0 ? 'steady' : `+${pvtDeltaMs} ms`})`
      : pvtPostMs !== null
        ? `${pvtPostMs} ms post`
        : pvtPreMs !== null
          ? `${pvtPreMs} ms pre`
          : null;

  return (
    <div
      data-testid="mind-shift-flight-log"
      className="flight-log-card rounded-2xl p-4 sm:p-5 text-left space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] neural-accent-text">
          Mind-Shift Flight Log
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-white/12 bg-[#141518] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#D4D4CE]">
            {armName}
            {frequencyHz && !hasHzInName ? ` · ${frequencyHz} Hz` : ''}
          </span>
          {onShareFingerprint && (
            <button
              type="button"
              disabled={sharingCard}
              onClick={onShareFingerprint}
              className="inline-flex items-center gap-1 rounded-full border neural-accent-pill px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold transition hover:opacity-90 disabled:opacity-60"
            >
              <Share2 className="h-3 w-3" />
              {sharingCard ? 'Exporting...' : 'Share Flight Card'}
            </button>
          )}
        </div>
      </div>

      {/* Start State -> Target Locked Trajectory */}
      <div className="flex flex-col gap-2 rounded-xl border border-white/[0.08] bg-[#0B0C0E] px-3.5 py-2.5 text-[#F3F1EC] sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#8E8E88]">
            Start State
          </div>
          <div className="text-xs sm:text-sm font-semibold text-[#F3F1EC]">{startLabel}</div>
        </div>
        <ArrowRight className="hidden sm:block h-4 w-4 shrink-0 text-[#34D399]" />
        <div className="min-w-0 sm:text-right">
          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#34D399]">
            Target Locked
          </div>
          <div className="text-xs sm:text-sm font-semibold text-[#F3F1EC]">{targetLabel}</div>
        </div>
      </div>

      <div className={`grid gap-2 ${pvtLabel ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'}`}>
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] px-3 py-2">
          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#8E8E88]">
            Duration
          </div>
          <div className="font-mono-tech mt-0.5 text-sm font-bold text-[#F3F1EC]">
            {formatFlightDuration(actualDurationSec)}
          </div>
          <div className="text-[10px] text-[#8E8E88]">
            of {plannedDurationMin}m plan
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] px-3 py-2">
          <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#8E8E88]">
            State Shift
          </div>
          <div
            className={`font-mono-tech mt-0.5 whitespace-nowrap text-sm font-bold ${
              shiftDelta < 0 ? 'text-rose-300' : 'text-[#34D399]'
            }`}
          >
            {baselineScore} → {postScore} (Δ {shiftDelta >= 0 ? `+${shiftDelta}` : shiftDelta})
          </div>
          <div className="text-[10px] text-[#8E8E88]">
            Self-rated shift
          </div>
        </div>

        {pvtLabel && (
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] px-3 py-2">
            <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#8E8E88]">
              PVT Delta
            </div>
            <div className="font-mono-tech mt-0.5 text-xs font-bold text-[#34D399]">
              {pvtLabel}
            </div>
            <div className="text-[10px] text-[#8E8E88]">
              1/RT Vigilance
            </div>
          </div>
        )}
      </div>

      {shareNote && onShareFingerprint && (
        <p className="text-[11px] font-medium neural-accent-text">{shareNote}</p>
      )}
    </div>
  );
}

export function DebriefView({
  sessionId,
  armName,
  cohortLabel,
  baselineScore,
  plannedDurationMin,
  actualDurationSec,
  liveAdjustments,
  ephemeralMode = false,
  pvtPreMs = null,
  pvtLapsesPre = null,
  pvtPreInvRt = null,
  pvtTrialCount = null,
  tappingCvPct = null,
  tappingMeanItiMs = null,
  hrvRmssdMs = null,
  hrvLfRatio = null,
  activeTrackKey = null,
  studySpecId,
  studyTitle,
  entrainmentType,
  frequencyHz,
  startStateLabel,
  targetStateLabel,
  profile = null,
  syncCode = null,
  isPro = false,
  freeQuotaReached = false,
  themeMode = 'night',
  foundingBetaActive = false,
  claimSnapshot = null,
  onProfileClaimed,
  onUpgradePro,
  onOpenOnboarding,
  onUnlockShareBonus,
  onLearningApplied,
  onStartNew,
  onViewInsights,
}: DebriefViewProps) {
  const [postScore, setPostScore] = useState<number>(Math.min(5, baselineScore + 2));
  const [workedRating, setWorkedRating] = useState<WorkedRating>('yes');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ephemeralCompleted, setEphemeralCompleted] = useState(false);
  const [studyOutcomeSaved, setStudyOutcomeSaved] = useState(false);
  const [showPostPvt, setShowPostPvt] = useState(false);
  const [pvtPostMs, setPvtPostMs] = useState<number | null>(null);
  const [pvtLapsesPost, setPvtLapsesPost] = useState<number | null>(null);
  const [pvtPostInvRt, setPvtPostInvRt] = useState<number | null>(null);
  const [pvtPostTrials, setPvtPostTrials] = useState<number | null>(pvtTrialCount);
  const [pvtRefreshHz, setPvtRefreshHz] = useState<number | null>(null);
  const [pvtDecileSpreadMs, setPvtDecileSpreadMs] = useState<number | null>(null);
  const [blindingGuess, setBlindingGuess] = useState<'active' | 'control' | 'unsure' | null>(null);
  const [sharingCard, setSharingCard] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [learningUpdate, setLearningUpdate] = useState<DebriefLearningUpdate | null>(null);
  const [bonusUnlocked, setBonusUnlocked] = useState(false);
  const [claimAgeInput, setClaimAgeInput] = useState('');
  const [claimProfessionInput, setClaimProfessionInput] = useState('');
  const [claimConsent, setClaimConsent] = useState(false);
  const [claimingProfile, setClaimingProfile] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimedProfile, setClaimedProfile] = useState<UserProfile | null>(null);
  const [claimedSyncCode, setClaimedSyncCode] = useState<string | null>(null);
  const [claimFeedbackSynced, setClaimFeedbackSynced] = useState(false);
  const [disclosure, setDisclosure] = useState(() =>
    computeDisclosurePrompts({ profile, syncCode })
  );

  const isStudyLabTrial = sessionId.startsWith('eph_study_');

  const handleClaimPostSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimSnapshot) return;
    setClaimError(null);
    const parsedAge = Number(claimAgeInput);
    if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 95) {
      setClaimError('Enter an age between 18 and 95.');
      return;
    }
    if (claimProfessionInput.trim().length < 2) {
      setClaimError('Enter your role or profession (e.g. Software Engineer, Student).');
      return;
    }
    if (!claimConsent) {
      setClaimError('Explicit GDPR consent is required to create your anonymous Sync Pass.');
      return;
    }
    setClaimingProfile(true);
    try {
      const res = await api.claimQuickTryProfile({
        occupationLabel: claimProfessionInput.trim(),
        age: Math.round(parsedAge),
        currentState: claimSnapshot.currentState,
        targetState: claimSnapshot.targetState,
        environment: claimSnapshot.environment,
        device: claimSnapshot.device,
        plannedDurationMin,
        actualDurationSec,
        armId: claimSnapshot.armId,
        armName,
        studySpecId,
        musicGenre: claimSnapshot.musicGenre,
        energyTier: claimSnapshot.energyTier,
        acousticParams: claimSnapshot.acousticParams,
        citedStudyIds: claimSnapshot.citedStudyIds,
        isCompleted: actualDurationSec >= 300 || actualDurationSec >= plannedDurationMin * 60 * 0.75,
        sourceSessionId: sessionId,
      });
      saveStoredProfileAuth(res.profile.id, res.profileToken, res.syncCode);
      setClaimedProfile(res.profile);
      setClaimedSyncCode(res.syncCode);
      onProfileClaimed?.(res);
      try {
        const debriefRes = await api.submitDebrief({
          sessionId: res.sessionId,
          actualDurationSec,
          postScore,
          workedRating,
          feedbackTags: selectedTags,
          liveAdjustments,
          notes,
          pvtPreMs,
          pvtPostMs,
          pvtLapsesPre,
          pvtLapsesPost,
          pvtPreInvRt,
          pvtPostInvRt,
          pvtTrialCount: pvtPostTrials ?? pvtTrialCount,
          pvtRefreshHz,
          pvtDecileSpreadMs,
          blindingGuess,
          tappingCvPct,
          tappingMeanItiMs,
          hrvRmssdMs,
          hrvLfRatio,
          activeTrackKey,
          studySpecId,
          studyTitle,
          entrainmentType,
          frequencyHz,
        });
        setLearningUpdate(debriefRes.learningUpdate);
        onLearningApplied?.(debriefRes.learningUpdate);
        setClaimFeedbackSynced(true);
      } catch {
        // Profile and session remain saved even if optional debrief sync fails
      }
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Could not save profile right now.');
    } finally {
      setClaimingProfile(false);
    }
  };

  useEffect(() => {
    recordCompletedLocalSession();
    setDisclosure(computeDisclosurePrompts({ profile, syncCode }));
  }, [sessionId]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }, [sessionId, ephemeralCompleted, learningUpdate]);
  const deltaPreview = postScore - baselineScore;
  const pvtDeltaMs =
    typeof pvtPreMs === 'number' && typeof pvtPostMs === 'number' ? pvtPostMs - pvtPreMs : null;
  const shareSeed = syncCode || profile?.id || sessionId;
  const resolvedStartLabel = startStateLabel || `Baseline ${baselineScore}/5`;
  const resolvedTargetLabel = targetStateLabel || armName;

  const handleShareFingerprint = async (shiftOverride?: number) => {
    setSharingCard(true);
    setShareNote(null);
    try {
      const outcome = await sharePublicNeuralFingerprint({
        seed: shareSeed,
        profile,
        highlight: {
          protocolLabel: armName,
          frequencyHz,
          shiftDelta: shiftOverride ?? deltaPreview,
          pvtDeltaMs,
        },
      });
      if (outcome === 'cancelled') return;
      try {
        localStorage.setItem('nootropic_fm_share_bonus_day_v1', new Date().toISOString().slice(0, 10));
      } catch {
        // ignore
      }
      setBonusUnlocked(true);
      onUnlockShareBonus?.();
      setShareNote(
        outcome === 'shared'
          ? 'Shared your public Neural Fingerprint card · +30m bonus ready!'
          : 'Public Card PNG saved and link copied · +30m bonus unlocked (zero private key).'
      );
      window.setTimeout(() => setShareNote(null), 5000);
    } finally {
      setSharingCard(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if ((ephemeralMode || sessionId.startsWith('eph_')) && !isStudyLabTrial) {
      setEphemeralCompleted(true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitDebrief({
        sessionId,
        actualDurationSec,
        postScore,
        workedRating,
        feedbackTags: selectedTags,
        liveAdjustments,
        notes,
        pvtPreMs,
        pvtPostMs,
        pvtLapsesPre,
        pvtLapsesPost,
        pvtPreInvRt,
        pvtPostInvRt,
        pvtTrialCount: pvtPostTrials ?? pvtTrialCount,
        pvtRefreshHz,
        pvtDecileSpreadMs,
        blindingGuess,
        tappingCvPct,
        tappingMeanItiMs,
        hrvRmssdMs,
        hrvLfRatio,
        activeTrackKey,
        studySpecId,
        studyTitle,
        entrainmentType,
        frequencyHz,
      });
      if (isStudyLabTrial) {
        setStudyOutcomeSaved(true);
        setEphemeralCompleted(true);
      } else {
        setLearningUpdate(res.learningUpdate);
        onLearningApplied?.(res.learningUpdate);
      }
    } catch {
      if (isStudyLabTrial) {
        setEphemeralCompleted(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (ephemeralCompleted) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="animate-rise glass-stage rounded-3xl p-6 sm:p-9 space-y-6 text-center">
          <SonicOrb mood="calm" size="md" label="Session Complete" themeMode={themeMode} />
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {studyOutcomeSaved
                ? 'Published to Open Study Leaderboard · Zero User PII'
                : 'Local-Only Privacy Mode · Zero Data Stored'}
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
              Your shift: <span className="text-aurora">{baselineScore} → {postScore} (Δ {deltaPreview >= 0 ? `+${deltaPreview}` : deltaPreview})</span>
            </h2>
            {pvtPostMs !== null && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1 font-mono-tech text-xs font-semibold text-[#34D399]">
                <Zap className="h-3.5 w-3.5 text-[#34D399]" />
                {pvtDeltaMs !== null
                  ? `Objective PVT: ${pvtPreMs} ms → ${pvtPostMs} ms (${pvtDeltaMs < 0 ? `${Math.abs(pvtDeltaMs)} ms faster` : pvtDeltaMs === 0 ? 'steady' : `+${pvtDeltaMs} ms`})`
                  : `Post-Session PVT: ${pvtPostMs} ms`}
              </div>
            )}
            <p className="mt-2 text-sm text-[#8E8E88]">
              {studyOutcomeSaved
                ? 'Your anonymous study efficacy rating has been aggregated into the live Study Lab Empirical Leaderboard with zero personal identity attached.'
                : 'Because research telemetry was opted out, nothing from this session was saved to your browser or to our servers. You can opt in anytime on the next session to unlock personal Bandit adaptation.'}
            </p>
          </div>
          <MindShiftFlightLogCard
            startLabel={resolvedStartLabel}
            targetLabel={resolvedTargetLabel}
            armName={armName}
            frequencyHz={frequencyHz}
            actualDurationSec={actualDurationSec}
            plannedDurationMin={plannedDurationMin}
            baselineScore={baselineScore}
            postScore={postScore}
            pvtPreMs={pvtPreMs}
            pvtPostMs={pvtPostMs}
            pvtDeltaMs={pvtDeltaMs}
            themeMode={themeMode}
            onShareFingerprint={() => void handleShareFingerprint(deltaPreview)}
            sharingCard={sharingCard}
            shareNote={shareNote}
          />
          {freeQuotaReached && !isPro && (
            <div
              data-testid="soft-landing-unlock-card"
              className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] p-4 text-left space-y-3"
            >
              <div className="text-xs font-semibold text-[#F3F1EC]">
                {bonusUnlocked
                  ? 'Bonus +30 Minutes Unlocked Today'
                  : 'Your 5-minute daily preview wrapped smoothly'}
              </div>
              <p className="text-[11px] leading-relaxed text-[#A3A39E]">
                Share your public Neural Fingerprint card (zero private sync keys) to unlock +30
                extra minutes right now, or start a 7-day free trial for unlimited full sessions.
              </p>
              <div className="flex flex-wrap gap-2">
                {!bonusUnlocked && (
                  <button
                    type="button"
                    disabled={sharingCard}
                    onClick={() => void handleShareFingerprint(deltaPreview)}
                    className="btn-aurora inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {sharingCard ? 'Preparing...' : 'Unlock +30m Free via Card Share'}
                  </button>
                )}
                {!isNativePlayStoreApp() && onUpgradePro && (
                  <button
                    type="button"
                    onClick={onUpgradePro}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Start 7-Day Free Trial · $59/yr ($0 Today)
                  </button>
                )}
              </div>
            </div>
          )}

          {disclosure.showSelfStudyOptInPrompt && onOpenOnboarding && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-[#121417] p-3.5 text-left text-xs">
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="font-semibold text-[#F3F1EC]">
                  Join Personal Blinded N-of-1 Self-Study
                </div>
                <p className="text-[11px] text-[#A3A39E]">
                  Save age/role priors + 25% Sham blinding across sessions to unlock your 8-session
                  causal lift proof in Memory.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#34D399]"
                >
                  Enable
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissDisclosurePrompt('self_study');
                    setDisclosure(computeDisclosurePrompts({ profile, syncCode }));
                  }}
                  className="rounded-lg px-2 py-1.5 text-[11px] text-[#8E8E88] hover:text-[#F3F1EC]"
                >
                  Not now
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={onViewInsights}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#16181C] px-5 py-3 text-sm font-semibold text-[#D4D4CE] transition hover:border-white/30 hover:text-[#F3F1EC]"
            >
              <BarChart3 className="h-4 w-4 text-[#34D399]" />
              Explore Public Research Brain
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="btn-aurora inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Start a New Session
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Safe Public Viral Share Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101114] px-4 py-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <NeuralFingerprintSigil
                seed={shareSeed}
                size={46}
                className="rounded-lg border border-white/10 bg-[#08090B] p-0.5"
              />
              <div className="min-w-0 text-xs">
                <div className="font-semibold text-[#F3F1EC]">Share Your Neural Fingerprint</div>
                <p className="text-[11px] text-[#8E8E88]">
                  Public 1080×1350 card with your sigil &amp; shift · zero private key.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={sharingCard}
              onClick={() => void handleShareFingerprint(deltaPreview)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#16181C] px-3.5 py-2 text-xs font-semibold text-[#F3F1EC] transition hover:border-emerald-400/50 disabled:opacity-60"
            >
              <Share2 className="h-3.5 w-3.5 text-[#34D399]" />
              {sharingCard ? 'Exporting...' : 'Share Card'}
            </button>
            {shareNote && (
              <p className="w-full text-[11px] font-medium text-[#34D399]">{shareNote}</p>
            )}
          </div>

          {!isPro && !foundingBetaActive && onUpgradePro && !freeQuotaReached && !isNativePlayStoreApp() && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-400/[0.08] px-4 py-3 text-left">
              <div className="text-xs text-amber-100">
                <strong className="text-[#F3F1EC]">Felt the difference?</strong> Unlock full sessions
                (15–60 min), all 10 curated styles &amp; Endless Stream with Pro.
              </div>
              <button
                type="button"
                onClick={onUpgradePro}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#0A0B0C] transition hover:bg-amber-300"
              >
                <Crown className="h-3.5 w-3.5" />
                Go Pro
              </button>
            </div>
          )}

          {!isStudyLabTrial && !profile && !claimedProfile && claimSnapshot && (
            <form
              data-testid="post-session-claim-card"
              onSubmit={(e) => void handleClaimPostSession(e)}
              className="rounded-xl border border-emerald-400/35 bg-[#101215] p-4 text-left space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F3F1EC]">
                  Optional: Save Anonymous Founding Beta Profile &amp; ?ref= Link
                </span>
                {foundingBetaActive && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#34D399]">
                    Free 14d Pro Included
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#A3A39E]">
                No email or password needed. Save your adaptive audio profile &amp; claim a Founding
                Member badge (first 100 members) plus +1 month Pro per referred friend.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="number"
                  min={18}
                  max={95}
                  value={claimAgeInput}
                  onChange={(e) => setClaimAgeInput(e.target.value)}
                  placeholder="Age (18+)"
                  className="rounded-xl border border-white/12 bg-[#0B0C0E] px-3 py-2 text-xs text-[#F3F1EC] placeholder-[#5F605C] focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={claimProfessionInput}
                  onChange={(e) => setClaimProfessionInput(e.target.value)}
                  placeholder="Role (e.g. Developer, Student)"
                  className="sm:col-span-2 rounded-xl border border-white/12 bg-[#0B0C0E] px-3 py-2 text-xs text-[#F3F1EC] placeholder-[#5F605C] focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[#A3A39E]">
                <input
                  type="checkbox"
                  checked={claimConsent}
                  onChange={(e) => setClaimConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-400"
                />
                <span>
                  <strong className="text-[#34D399]">GDPR Explicit Consent:</strong> Save anonymous
                  session learning &amp; Sync Pass (18+ General Wellness audio tool, not a medical
                  device).
                </span>
              </label>
              {claimError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/12 px-3 py-1.5 text-xs text-rose-200">
                  {claimError}
                </div>
              )}
              <button
                type="submit"
                disabled={claimingProfile}
                className="btn-aurora w-full rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
              >
                {claimingProfile ? 'Saving Sync Pass...' : 'Save Founding Beta Profile & ?ref= Link'}
              </button>
            </form>
          )}

          {(claimedProfile || profile) && (
            <div className="space-y-3">
              {claimedProfile && (
                <div
                  data-testid="post-session-claim-success"
                  className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-left text-xs text-[#F3F1EC] space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#34D399]">
                    <span>
                      Anonymous Profile Saved
                      {claimedProfile.foundingMemberNumber
                        ? ` · Founding Member #${claimedProfile.foundingMemberNumber}`
                        : ''}
                    </span>
                    {claimedSyncCode && (
                      <code className="font-mono-tech rounded border border-emerald-400/35 bg-[#0B0C0E] px-2 py-0.5 text-[11px] text-[#34D399]">
                        {claimedSyncCode}
                      </code>
                    )}
                  </div>
                  <p className="text-[11px] text-[#D4D4CE]">
                    {claimedProfile.proUntil
                      ? `Free Founding Beta Pro active until ${new Date(claimedProfile.proUntil).toLocaleDateString()}.`
                      : 'Free Founding Beta Pro active.'}{' '}
                    {claimFeedbackSynced
                      ? 'Your session rating & feedback have been synced to your adaptive model.'
                      : 'Your session is saved to your anonymous Sync Pass.'}
                  </p>
                </div>
              )}
              <ReferralPanel profile={claimedProfile ?? profile} />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (learningUpdate) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="animate-rise glass-stage rounded-2xl p-6 sm:p-9 space-y-6 text-center">
          <SonicOrb mood="calm" size="md" label="Synapse Updated" themeMode={themeMode} />

          <div>
            <h2 className="text-2xl font-semibold text-[#F3F1EC] sm:text-3xl">
              nootropic.fm just <span className="text-[#34D399]">learned from you.</span>
            </h2>
            <p className="mt-2 text-sm text-[#A3A39E]">
              Protocol <strong className="text-[#F3F1EC]">{learningUpdate.armName}</strong> has been
              re-weighted across both your personal profile and collective cohort intelligence.
            </p>
          </div>

          <MindShiftFlightLogCard
            startLabel={resolvedStartLabel}
            targetLabel={resolvedTargetLabel}
            armName={learningUpdate.armName}
            frequencyHz={frequencyHz}
            actualDurationSec={actualDurationSec}
            plannedDurationMin={plannedDurationMin}
            baselineScore={baselineScore}
            postScore={postScore}
            pvtPreMs={pvtPreMs}
            pvtPostMs={pvtPostMs}
            pvtDeltaMs={pvtDeltaMs}
            themeMode={themeMode}
            onShareFingerprint={() => void handleShareFingerprint(learningUpdate.delta)}
            sharingCard={sharingCard}
            shareNote={shareNote}
          />

          <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4">
              <div className="text-[11px] text-[#8E8E88]">Measured Shift (Δ)</div>
              <div
                className={`font-mono-tech mt-1 text-3xl font-bold ${
                  learningUpdate.delta >= 0 ? 'text-[#34D399]' : 'text-rose-300'
                }`}
              >
                {learningUpdate.delta >= 0 ? `+${learningUpdate.delta}` : learningUpdate.delta}
              </div>
              <div className="text-[11px] text-[#8E8E88]">
                Bandit Reward: {Math.round(learningUpdate.reward * 100)}/100
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4">
              <div className="text-[11px] text-[#8E8E88]">Your Personal Fit</div>
              <div className="font-mono-tech mt-1 text-3xl font-bold text-[#F3F1EC]">
                {learningUpdate.profileSuccessRatePct}%
              </div>
              <div className="text-[11px] text-[#8E8E88]">
                from {learningUpdate.profileTrials} personal trials
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4">
              <div className="text-[11px] text-[#8E8E88]">Collective Cohort Fit</div>
              <div className="font-mono-tech mt-1 text-3xl font-bold text-[#34D399]">
                {learningUpdate.cohortSuccessRatePct}%
              </div>
              <div className="text-[11px] text-[#8E8E88]">
                from {learningUpdate.cohortTrials} real sessions
              </div>
            </div>
          </div>

          <div
            data-testid="blinded-self-study-pill"
            className="rounded-xl border border-white/12 bg-[#121417] p-4 text-left text-xs text-[#D4D4CE] space-y-1"
          >
            <div className="inline-flex items-center gap-1.5 font-semibold text-[#34D399]">
              <FlaskConical className="h-4 w-4" />
              Blinded N-of-1 Self-Study · Session{' '}
              {Math.max(1, learningUpdate.neuralMemory?.learnedSessions ?? learningUpdate.profileTrials)} of 8 Logged
            </div>
            <p className="leading-relaxed text-[#A3A39E]">
              Active vs. 25% Sham masking stays preserved across individual sessions so expectations
              never bias your ratings. Aggregate personal effect unlocks in <strong className="text-[#F3F1EC]">Memory</strong> once you reach 8 logged sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#101114] px-4 py-3 text-xs text-[#D4D4CE]">
            <span>
              Updated cohort:{' '}
              <span className="font-semibold text-[#F3F1EC]">{learningUpdate.cohortLabel}</span>
            </span>
            {learningUpdate.learnedGenreLabel && typeof learningUpdate.learnedGenreFitPct === 'number' && (
              <span className="font-mono-tech rounded border border-white/15 bg-[#16181C] px-2 py-0.5 text-[11px] text-[#34D399]">
                Music Fit: {learningUpdate.learnedGenreLabel} ({learningUpdate.learnedGenreFitPct}%)
              </span>
            )}
            {learningUpdate.preferredModMult !== 1.0 && (
              <span className="font-mono-tech rounded border border-white/15 bg-[#16181C] px-2 py-0.5 text-[11px] text-[#34D399]">
                Personal AM Depth: {Math.round(learningUpdate.preferredModMult * 100)}%
              </span>
            )}
            {pvtPostMs !== null && (
              <span className="font-mono-tech rounded border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-[#34D399]">
                {pvtDeltaMs !== null
                  ? `PVT: ${pvtPreMs}→${pvtPostMs} ms (${pvtDeltaMs < 0 ? `${Math.abs(pvtDeltaMs)} ms faster` : pvtDeltaMs === 0 ? 'steady' : `+${pvtDeltaMs} ms`})`
                  : `Post-PVT: ${pvtPostMs} ms`}
              </span>
            )}
          </div>

          {learningUpdate.neuralMemory && (() => {
            const mem = learningUpdate.neuralMemory;
            const isDay = themeMode === 'daylight';
            return (
              <div
                data-testid="debrief-neural-memory-proof"
                className={`rounded-xl border p-4 text-left space-y-2 ${
                  isDay
                    ? 'border-slate-300/90 bg-white text-slate-900'
                    : 'border-emerald-400/25 bg-[#0D1117] text-[#F3F1EC]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] ${
                      isDay ? 'text-[#1E40AF]' : 'text-[#34D399]'
                    }`}
                  >
                    Neural AI Calibration Updated
                  </span>
                  <span
                    className={`font-mono-tech text-xs font-bold ${
                      isDay ? 'text-[#047857]' : 'text-[#34D399]'
                    }`}
                  >
                    {mem.calibrationPct}% Calibrated ({mem.learnedSessions} sessions)
                  </span>
                </div>
                <div
                  className={`h-1.5 w-full overflow-hidden rounded-full ${
                    isDay ? 'bg-slate-200' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`h-full rounded-full ${isDay ? 'bg-[#047857]' : 'bg-[#34D399]'}`}
                    style={{ width: `${Math.max(4, mem.calibrationPct)}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-tech">
                  <span
                    className={`rounded border px-2 py-0.5 ${
                      isDay ? 'border-slate-300 bg-slate-50 text-slate-800' : 'border-white/12 bg-[#14171D] text-[#D4D4CE]'
                    }`}
                  >
                    IAF {mem.personalIafHz.toFixed(1)} Hz
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 ${
                      isDay ? 'border-slate-300 bg-slate-50 text-slate-800' : 'border-white/12 bg-[#14171D] text-[#D4D4CE]'
                    }`}
                  >
                    Focus {mem.focusOffsetHz >= 0 ? `+${mem.focusOffsetHz.toFixed(1)}` : mem.focusOffsetHz.toFixed(1)} Hz
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 ${
                      isDay ? 'border-slate-300 bg-slate-50 text-slate-800' : 'border-white/12 bg-[#14171D] text-[#D4D4CE]'
                    }`}
                  >
                    Dose {Math.round(mem.focusModMult * 100)}% / Calm {Math.round(mem.calmModMult * 100)}%
                  </span>
                  {mem.causalLiftMs !== null && mem.learnedSessions >= 8 && (
                    <span
                      className={`rounded border px-2 py-0.5 font-bold ${
                        isDay
                          ? 'border-emerald-600/30 bg-emerald-50 text-[#047857]'
                          : 'border-emerald-400/40 bg-emerald-500/15 text-[#34D399]'
                      }`}
                    >
                      Active vs Sham Proof: {mem.causalLiftMs > 0 ? `${mem.causalLiftMs} ms faster` : `${mem.causalLiftMs} ms`}
                    </span>
                  )}
                </div>
                {mem.lastInsightLine && (
                  <p className={`text-xs leading-relaxed ${isDay ? 'text-slate-600' : 'text-[#A3A39E]'}`}>
                    {mem.lastInsightLine}
                  </p>
                )}
              </div>
            );
          })()}

          {freeQuotaReached && !isPro && (
            <div
              data-testid="soft-landing-unlock-card"
              className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] p-4 text-left space-y-3"
            >
              <div className="text-xs font-semibold text-[#F3F1EC]">
                {bonusUnlocked
                  ? 'Bonus +30 Minutes Unlocked Today'
                  : 'Your 5-minute daily preview wrapped smoothly'}
              </div>
              <p className="text-[11px] leading-relaxed text-[#A3A39E]">
                Share your public Neural Fingerprint card (zero private sync keys) to unlock +30
                extra minutes right now, or start a 7-day free trial for unlimited full sessions.
              </p>
              <div className="flex flex-wrap gap-2">
                {!bonusUnlocked && (
                  <button
                    type="button"
                    disabled={sharingCard}
                    onClick={() => void handleShareFingerprint(deltaPreview)}
                    className="btn-aurora inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {sharingCard ? 'Preparing...' : 'Unlock +30m Free via Card Share'}
                  </button>
                )}
                {!isNativePlayStoreApp() && onUpgradePro && (
                  <button
                    type="button"
                    onClick={onUpgradePro}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Start 7-Day Free Trial · $59/yr ($0 Today)
                  </button>
                )}
              </div>
            </div>
          )}

          {disclosure.showSelfStudyOptInPrompt && onOpenOnboarding && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-[#121417] p-3.5 text-left text-xs">
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="font-semibold text-[#F3F1EC]">
                  Join Personal Blinded N-of-1 Self-Study
                </div>
                <p className="text-[11px] text-[#A3A39E]">
                  Save age/role priors + 25% Sham blinding across sessions to unlock your 8-session
                  causal lift proof in Memory.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#34D399]"
                >
                  Enable
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissDisclosurePrompt('self_study');
                    setDisclosure(computeDisclosurePrompts({ profile, syncCode }));
                  }}
                  className="rounded-lg px-2 py-1.5 text-[11px] text-[#8E8E88] hover:text-[#F3F1EC]"
                >
                  Not now
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={onViewInsights}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#16181C] px-5 py-3 text-sm font-semibold text-[#D4D4CE] transition hover:border-white/30 hover:text-[#F3F1EC]"
            >
              <BarChart3 className="h-4 w-4 text-[#34D399]" />
              View Research Brain
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="btn-aurora inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Start a New Session
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Safe Public Viral Share Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101114] px-4 py-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <NeuralFingerprintSigil
                seed={shareSeed}
                size={46}
                className="rounded-lg border border-white/10 bg-[#08090B] p-0.5"
              />
              <div className="min-w-0 text-xs">
                <div className="font-semibold text-[#F3F1EC]">Share Your Neural Fingerprint</div>
                <p className="text-[11px] text-[#8E8E88]">
                  Public 1080×1350 card with your sigil &amp; shift · zero private key.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={sharingCard}
              onClick={() => void handleShareFingerprint(learningUpdate.delta)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#16181C] px-3.5 py-2 text-xs font-semibold text-[#F3F1EC] transition hover:border-emerald-400/50 disabled:opacity-60"
            >
              <Share2 className="h-3.5 w-3.5 text-[#34D399]" />
              {sharingCard ? 'Exporting...' : 'Share Card'}
            </button>
            {shareNote && (
              <p className="w-full text-[11px] font-medium text-[#34D399]">{shareNote}</p>
            )}
          </div>

          {!isPro && !foundingBetaActive && onUpgradePro && !freeQuotaReached && !isNativePlayStoreApp() && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-400/[0.08] px-4 py-3 text-left">
              <div className="text-xs text-amber-100">
                <strong className="text-[#F3F1EC]">Felt the difference?</strong> Unlock full sessions
                (15–60 min), all 10 curated styles &amp; Endless Stream with Pro.
              </div>
              <button
                type="button"
                onClick={onUpgradePro}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#0A0B0C] transition hover:bg-amber-300"
              >
                <Crown className="h-3.5 w-3.5" />
                Go Pro
              </button>
            </div>
          )}

          {profile && <ReferralPanel profile={profile} />}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="animate-rise glass-stage rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Post-Session Debrief · 10 seconds
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-[#F3F1EC] sm:text-3xl">
            How did your mind <span className="text-[#34D399]">respond?</span>
          </h1>
          <p className="mt-1 text-xs text-[#8E8E88]">
            Protocol: <span className="text-[#D4D4CE]">{armName}</span> · Cohort:{' '}
            <span className="text-[#D4D4CE]">{cohortLabel}</span> · Listened:{' '}
            <span className="font-mono-tech text-[#D4D4CE]">
              {Math.max(1, Math.round(actualDurationSec / 60))} / {plannedDurationMin} min
            </span>
          </p>
        </div>

        <MindShiftFlightLogCard
          startLabel={resolvedStartLabel}
          targetLabel={resolvedTargetLabel}
          armName={armName}
          frequencyHz={frequencyHz}
          actualDurationSec={actualDurationSec}
          plannedDurationMin={plannedDurationMin}
          baselineScore={baselineScore}
          postScore={postScore}
          pvtPreMs={pvtPreMs}
          pvtPostMs={pvtPostMs}
          pvtDeltaMs={pvtDeltaMs}
          themeMode={themeMode}
        />

        {/* Before -> After Delta visualizer */}
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#D4D4CE]">
              Your state <strong className="text-[#F3F1EC]">NOW</strong> (started at {baselineScore}/5)
            </span>
            <span
              className={`font-mono-tech shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-sm font-bold ${
                deltaPreview > 0
                  ? 'bg-emerald-500/15 text-[#34D399]'
                  : deltaPreview < 0
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-white/10 text-[#D4D4CE]'
              }`}
            >
              {baselineScore} → {postScore} (Δ {deltaPreview >= 0 ? `+${deltaPreview}` : deltaPreview})
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                onClick={() => setPostScore(score)}
                className={`rounded-xl border py-3 text-center font-mono-tech text-base font-bold transition-all ${
                  postScore === score
                    ? 'scale-105 border-emerald-400/70 bg-emerald-400/15 text-[#F3F1EC]'
                    : 'border-white/[0.08] bg-[#131417] text-[#8E8E88] hover:border-white/25'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
        </div>

        {/* Optional 20-Trial Visual 1/RT Post-Session Cognitive Benchmark */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#121417] px-4 py-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3F1EC]">
              <Zap className="h-3.5 w-3.5 text-[#34D399]" />
              20-Trial Visual 1/RT Brain Benchmark (optional)
            </div>
            <p className="text-[11px] text-[#8E8E88]">
              {pvtPostMs !== null
                ? pvtDeltaMs !== null
                  ? `Measured shift: ${pvtPreInvRt !== null && pvtPostInvRt !== null ? `${pvtPreInvRt.toFixed(2)}→${pvtPostInvRt.toFixed(2)} s⁻¹ · ` : ''}${pvtPreMs} ms → ${pvtPostMs} ms (${pvtDeltaMs < 0 ? `${Math.abs(pvtDeltaMs)} ms faster` : pvtDeltaMs === 0 ? 'steady' : `+${pvtDeltaMs} ms`}) · Lapses: ${pvtLapsesPost ?? 0}`
                  : `Recorded post-session speed: ${pvtPostInvRt !== null ? `${pvtPostInvRt.toFixed(2)} s⁻¹ · ` : ''}${pvtPostMs} ms · Lapses: ${pvtLapsesPost ?? 0}`
                : typeof pvtPreMs === 'number'
                  ? `Pre-session baseline was ${pvtPreInvRt !== null ? `${pvtPreInvRt.toFixed(2)} s⁻¹ (${pvtPreMs} ms)` : `${pvtPreMs} ms`}. Run 20 visual flashes (~75s) for pre/post delta.`
                  : 'Run 20 rAF-synced visual flashes (~75s) to attach a psychometrically powered 1/RT benchmark.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPostPvt(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#181A1F] px-3.5 py-2 text-xs font-semibold text-[#F3F1EC] transition hover:border-emerald-400/50"
          >
            <Zap className="h-3.5 w-3.5 text-[#34D399]" />
            {pvtPostMs !== null ? `Retake (${pvtPostInvRt !== null ? `${pvtPostInvRt.toFixed(2)} s⁻¹` : `${pvtPostMs} ms`})` : 'Run 20-Trial PVT'}
          </button>
        </div>

        {/* Worked rating */}
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setWorkedRating('yes')}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
              workedRating === 'yes'
                ? 'border-emerald-400/70 bg-emerald-500/15 text-[#34D399]'
                : 'border-white/[0.08] bg-[#131417] text-[#D4D4CE] hover:border-white/25'
            }`}
          >
            <ThumbsUp className="h-5 w-5" />
            Worked clearly
          </button>
          <button
            type="button"
            onClick={() => setWorkedRating('partial')}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
              workedRating === 'partial'
                ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                : 'border-white/[0.08] bg-[#131417] text-[#D4D4CE] hover:border-white/25'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5" />
            Somewhat
          </button>
          <button
            type="button"
            onClick={() => setWorkedRating('no')}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
              workedRating === 'no'
                ? 'border-rose-400/70 bg-rose-500/15 text-rose-200'
                : 'border-white/[0.08] bg-[#131417] text-[#D4D4CE] hover:border-white/25'
            }`}
          >
            <ThumbsDown className="h-5 w-5" />
            Didn’t work
          </button>
        </div>

        {/* Free-response reflection + subtle whisper tags */}
        <div className="space-y-3">
          <div className="glow-input-wrap">
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="In your own words, what happened during the session? (optional)"
              className="w-full resize-none rounded-[0.8rem] bg-[#0B0C0E] px-4 py-3 text-sm text-[#F3F1EC] placeholder-[#5F605C] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FEEDBACK_WHISPERS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-lg border px-3 py-1.5 text-xs transition-all ${
                  selectedTags.includes(tag)
                    ? 'border-emerald-400/60 bg-emerald-400/15 text-[#F3F1EC]'
                    : 'subtle-chip'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Blinding Integrity Check (validates 25% stratified sham masking) */}
        {!ephemeralMode && !isStudyLabTrial && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#101114] px-4 py-3">
            <span className="text-[11px] font-medium text-[#D4D4CE]">
              Blind Check (optional): Did neural modulation feel active?
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'active' as const, label: 'Active Modulation' },
                  { id: 'control' as const, label: 'Pure Control' },
                  { id: 'unsure' as const, label: 'Not Sure' },
                ]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBlindingGuess((prev) => (prev === opt.id ? null : opt.id))}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    blindingGuess === opt.id
                      ? 'border-emerald-400/55 bg-emerald-500/15 text-[#34D399]'
                      : 'border-white/10 bg-[#14161A] text-[#8E8E88] hover:text-[#F3F1EC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="btn-aurora flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-semibold disabled:opacity-60"
        >
          <CheckCircle2 className="h-5 w-5" />
          {isStudyLabTrial
            ? submitting
              ? 'Publishing anonymous study outcome...'
              : 'Submit Anonymous Study Rating (Leaderboard)'
            : ephemeralMode
              ? 'See Local Session Summary'
              : submitting
                ? 'Updating neural model...'
                : 'Save Feedback & Train Platform'}
        </button>
      </div>

      {showPostPvt && (
        <PvtBenchmarkModal
          phase="post"
          baselineMs={pvtPreMs}
          baselineInvRt={pvtPreInvRt}
          onComplete={(res) => {
            setPvtPostMs(res.medianMs);
            setPvtLapsesPost(res.lapses);
            setPvtPostInvRt(res.meanInvRt);
            setPvtPostTrials(res.trialCount);
            setPvtRefreshHz(res.refreshHz);
            setPvtDecileSpreadMs(res.decileSpreadMs);
            setShowPostPvt(false);
            if (!ephemeralMode && !sessionId.startsWith('eph_')) {
              void api
                .saveSessionPvt({
                  sessionId,
                  phase: 'post',
                  medianMs: res.medianMs,
                  lapses: res.lapses,
                  meanInvRt: res.meanInvRt,
                  trialCount: res.trialCount,
                  refreshHz: res.refreshHz,
                  decileSpreadMs: res.decileSpreadMs,
                })
                .catch(() => {});
            }
          }}
          onClose={() => setShowPostPvt(false)}
        />
      )}
    </div>
  );
}
