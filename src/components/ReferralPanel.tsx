import { useEffect, useState } from 'react';
import { Award, Check, Copy, Gift, ShieldAlert } from 'lucide-react';
import type { ReferralSummary, UserProfile } from '../../shared/types';
import { api } from '../lib/api';

interface ReferralPanelProps {
  profile: UserProfile | null;
  onCreateProfileCta?: () => void;
  compact?: boolean;
}

export function ReferralPanel({
  profile,
  onCreateProfileCta,
  compact = false,
}: ReferralPanelProps) {
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!profile?.id) {
      setSummary(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void api
      .getReferralSummary()
      .then((res) => {
        if (!cancelled) setSummary(res.summary);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.id]);

  if (!profile) {
    return (
      <div className="rounded-xl border border-emerald-400/30 bg-[#131518] p-3.5 text-left space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F3F1EC]">
          <Gift className="h-4 w-4 text-[#34D399]" />
          <span>Founding Member Badge &amp; Affiliate Referral Program</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#A3A39E]">
          Save an anonymous profile (no email or password required) to unlock your personal{' '}
          <code className="font-mono-tech text-[#34D399]">?ref=</code> invite link, earn{' '}
          <strong className="text-[#F3F1EC]">+1 month Pro</strong> per friend who completes a real
          session (up to 6 months), and accrue a{' '}
          <strong className="text-[#F3F1EC]">30% affiliate commission</strong> during their first 12
          months.
        </p>
        {onCreateProfileCta && (
          <button
            type="button"
            onClick={onCreateProfileCta}
            className="btn-aurora rounded-lg px-3 py-1.5 text-xs font-semibold"
          >
            Claim Anonymous Profile &amp; Ref Link
          </button>
        )}
      </div>
    );
  }

  const refCode = summary?.referralCode ?? profile.referralCode ?? '';
  const shareUrl =
    summary?.shareUrl || (refCode ? `https://app.nootropic.fm/?ref=${refCode}` : '');
  const memberNum = summary?.foundingMemberNumber ?? profile.foundingMemberNumber ?? null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div
      data-testid="referral-panel"
      className="rounded-xl border border-emerald-400/35 bg-[#101215] p-3.5 text-left space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F3F1EC]">
          <Gift className="h-4 w-4 text-[#34D399]" />
          <span>Share &amp; Earn · +1 Mo Pro + 30% Affiliate Commission</span>
        </div>
        {memberNum && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#34D399]">
            <Award className="h-3 w-3" />
            Founding Member #{memberNum} / 100
          </span>
        )}
      </div>

      {shareUrl && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-white/12 bg-[#0B0C0E] px-3 py-2">
          <code className="min-w-0 flex-1 truncate font-mono-tech text-[11px] text-[#34D399]">
            {shareUrl}
          </code>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-[#F3F1EC] hover:bg-emerald-500/20"
          >
            {copied ? <Check className="h-3 w-3 text-[#34D399]" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-white/10 bg-[#0B0C0E] p-2">
          <div className="font-mono-tech text-sm font-bold text-[#F3F1EC]">
            {loading && !summary ? '...' : `${summary?.qualifiedCount ?? 0}`}
          </div>
          <div className="text-[10px] text-[#8E8E88]">
            Completed ({summary?.pendingCount ?? 0} pending)
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#0B0C0E] p-2">
          <div className="font-mono-tech text-sm font-bold text-[#34D399]">
            +{summary?.proMonthsEarned ?? profile.referralProMonthsEarned ?? 0}/{summary?.maxProMonths ?? 6} mo
          </div>
          <div className="text-[10px] text-[#8E8E88]">Free Pro Earned</div>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#0B0C0E] p-2">
          <div className="font-mono-tech text-sm font-bold text-[#F3F1EC]">
            ${((summary?.commissionBalanceCents ?? 0) / 100).toFixed(2)}
          </div>
          <div className="text-[10px] text-[#8E8E88]">30% Ledger (Manual)</div>
        </div>
      </div>

      {!compact && (
        <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#0B0C0E] px-2.5 py-2 text-[10px] leading-relaxed text-[#8E8E88]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
          <span>
            <strong>Affiliate Terms &amp; Anti-Abuse:</strong> Earn +1 month free Pro per friend who
            completes a full session (capped at 6 months) and a 30% affiliate commission ledger
            recorded on their first 12 months of paid Pro (reviewed &amp; paid manually later).
            Self-referrals and duplicate device/IP signups are automatically excluded. This is a
            marketing affiliate commission—never profit-sharing, equity, or an investment.
          </span>
        </div>
      )}
    </div>
  );
}
