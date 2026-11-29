import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Gift, ShieldCheck, X } from 'lucide-react';
import type { FoundingBetaConfig, FoundingPriceTier, UserProfile } from '../../shared/types';
import { api } from '../lib/api';

function formatBetaCountdown(endsAtIso: string): string {
  const endMs = Date.parse(endsAtIso);
  if (!Number.isFinite(endMs)) return '14d beta window';
  const diffMs = Math.max(0, endMs - Date.now());
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.floor((diffMs % (60 * 60 * 1000)) / 60_000);
  return `${hours}h ${mins}m left`;
}

interface FoundingBetaBannerProps {
  foundingBeta?: FoundingBetaConfig | null;
  profile: UserProfile | null;
  onOpenReserveModal: () => void;
  onOpenReferralDrawer: () => void;
}

export function FoundingBetaBanner({
  foundingBeta,
  profile,
  onOpenReserveModal,
  onOpenReferralDrawer,
}: FoundingBetaBannerProps) {
  const [countdownLabel, setCountdownLabel] = useState(() =>
    foundingBeta?.endsAt ? formatBetaCountdown(foundingBeta.endsAt) : '14d free Pro'
  );

  useEffect(() => {
    if (!foundingBeta?.endsAt) return;
    setCountdownLabel(formatBetaCountdown(foundingBeta.endsAt));
    const id = window.setInterval(() => {
      setCountdownLabel(formatBetaCountdown(foundingBeta.endsAt));
    }, 60_000);
    return () => window.clearInterval(id);
  }, [foundingBeta?.endsAt]);

  if (!foundingBeta?.active) return null;

  const spotsLeft = Math.max(
    0,
    foundingBeta.foundingMembersCap - foundingBeta.foundingMembersCount
  );
  const effectiveEndsIso = profile?.proUntil || foundingBeta.endsAt;
  const endsDateLabel =
    effectiveEndsIso && Number.isFinite(Date.parse(effectiveEndsIso))
      ? new Date(effectiveEndsIso).toLocaleDateString()
      : null;

  return (
    <div
      data-testid="founding-beta-banner"
      className="mx-auto mb-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-400/30 bg-[#0B0C0E] px-3.5 py-2.5 text-xs"
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#34D399]">
          <Clock className="h-3 w-3 shrink-0" />
          Founding Beta · {countdownLabel}
        </span>
        {profile?.foundingMemberNumber ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-[#131518] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#F3F1EC]">
            <Award className="h-3 w-3 text-[#34D399]" />
            Founding Member #{profile.foundingMemberNumber}
            {endsDateLabel ? ` · Free Pro until ${endsDateLabel}` : ''}
          </span>
        ) : (
          <span className="text-[11px] text-[#A3A39E]">
            Free Pro active{endsDateLabel ? ` until ${endsDateLabel}` : ' for 14 days'} · {spotsLeft} of {foundingBeta.foundingMembersCap} Founding Member badges left
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-testid="open-referral-from-banner"
          onClick={onOpenReferralDrawer}
          className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#141518] px-2.5 py-1.5 text-[11px] font-semibold text-[#D4D4CE] transition hover:border-emerald-400/45 hover:text-[#F3F1EC]"
        >
          <Gift className="h-3 w-3 text-[#34D399]" />
          Refer · +1 mo Pro
        </button>
        <button
          type="button"
          data-testid="reserve-founding-price-btn"
          onClick={onOpenReserveModal}
          className="btn-aurora inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
        >
          Reserve founding price after beta
        </button>
      </div>
    </div>
  );
}

interface FoundingReservationModalProps {
  open: boolean;
  onClose: () => void;
  profileId?: string;
  betaEndsAt?: string;
}

const PRICE_OPTIONS: Array<{
  tier: FoundingPriceTier;
  label: string;
  sublabel: string;
  badge?: string;
}> = [
  {
    tier: 'founder_4_99_mo',
    label: '$4.99 / month',
    sublabel: 'Early Individual Founding Rate (locked for 12 months)',
  },
  {
    tier: 'founder_7_99_mo',
    label: '$7.99 / month',
    sublabel: 'Founding Supporter + Priority Custom Vibe Generation',
  },
  {
    tier: 'founder_39_yr',
    label: '$39 / year',
    sublabel: 'Annual Founding Pass ($3.25/mo equiv.)',
    badge: 'Best Value',
  },
];

export function FoundingReservationModal({
  open,
  onClose,
  profileId,
  betaEndsAt,
}: FoundingReservationModalProps) {
  const [email, setEmail] = useState('');
  const [selectedTier, setSelectedTier] = useState<FoundingPriceTier>('founder_4_99_mo');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedTier, setSavedTier] = useState<FoundingPriceTier | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm explicit GDPR email consent so we can send your rate link.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.reserveFoundingPrice({
        email: email.trim(),
        priceTier: selectedTier,
        profileId,
        consentAccepted: true,
      });
      setSavedTier(res.priceTier);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reservation right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="founding-reserve-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="animate-step glass-stage my-auto w-full max-w-lg rounded-2xl border border-white/15 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#34D399]">
              No Credit Card Required
            </span>
            <h2
              id="founding-reserve-title"
              className="mt-2 font-display text-lg font-bold text-[#F3F1EC] sm:text-xl"
            >
              Reserve Your Post-Beta Founding Price
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close founding price modal"
            className="rounded-lg p-1.5 text-[#8E8E88] hover:bg-white/10 hover:text-[#F3F1EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#A3A39E]">
          Your 14-day Founding Beta Pro access runs free{' '}
          {betaEndsAt ? `until ${new Date(betaEndsAt).toLocaleDateString()}` : ''}. Pick the post-beta
          rate you would actually pay—no card charged today, cancelable anytime.
        </p>

        {savedTier ? (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#34D399]">
              <CheckCircle2 className="h-4 w-4" />
              Founding Rate Reserved ({PRICE_OPTIONS.find((o) => o.tier === savedTier)?.label})
            </div>
            <p className="text-xs text-[#D4D4CE]">
              Saved in our encrypted beta ledger. We will only email you once when your Founding
              Beta access wraps up.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-aurora mt-2 w-full rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              Back to Studio
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
            <div className="space-y-2">
              {PRICE_OPTIONS.map((opt) => {
                const active = selectedTier === opt.tier;
                return (
                  <button
                    key={opt.tier}
                    type="button"
                    data-testid={`tier-${opt.tier}`}
                    onClick={() => setSelectedTier(opt.tier)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                      active
                        ? 'border-emerald-400/60 bg-emerald-500/12'
                        : 'border-white/12 bg-[#131518] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-sm font-bold text-[#F3F1EC]">
                          {opt.label}
                        </span>
                        {opt.badge && (
                          <span className="rounded border border-emerald-400/35 bg-[#0B0C0E] px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold uppercase text-[#34D399]">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#A3A39E]">{opt.sublabel}</div>
                    </div>
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border ${
                        active
                          ? 'border-emerald-400 bg-[#34D399]'
                          : 'border-white/25 bg-[#0B0C0E]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="founding-reserve-email"
                className="mb-1 block text-[11px] font-medium text-[#D4D4CE]"
              >
                Email for your founding price link
              </label>
              <input
                id="founding-reserve-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder-[#5F605C] focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-[#0B0C0E] px-3 py-2.5 text-[11px] leading-relaxed text-[#A3A39E]">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-emerald-400"
              />
              <span>
                <strong className="inline-flex items-center gap-1 text-[#34D399]">
                  <ShieldCheck className="h-3.5 w-3.5" /> GDPR Email Consent:
                </strong>{' '}
                I consent to nootropic.fm storing my email strictly to notify me when the Founding
                Beta ends with my selected pricing tier (delete anytime via Privacy). General Wellness
                audio platform (18+, not a medical device).
              </span>
            </label>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-aurora w-full rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? 'Saving reservation...' : 'Reserve Founding Price (No Card Needed)'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
