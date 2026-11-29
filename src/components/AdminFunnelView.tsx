import { useEffect, useState } from 'react';
import { Activity, Lock, RefreshCw, Shield, Trash2 } from 'lucide-react';
import type { AdminFunnelSummary } from '../../shared/types';
import { api } from '../lib/api';

const ADMIN_SESSION_STORAGE_KEY = 'nootropic_fm_admin_session_tok';

export function AdminFunnelView({ onBack }: { onBack?: () => void }) {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [summary, setSummary] = useState<AdminFunnelSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadSummary = async (tok: string) => {
    if (!tok.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminFunnel(tok.trim());
      setSummary(res.summary);
      try {
        sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, tok.trim());
      } catch {
        // ignore storage restrictions
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unauthorized or network error.');
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token.trim()) {
      void loadSummary(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleInternal = async (profileId: string, nextInternal: boolean) => {
    if (!token.trim()) return;
    setStatusMsg(null);
    try {
      await api.toggleProfileInternal(token.trim(), profileId, nextInternal);
      setStatusMsg(`Updated ${profileId} -> is_internal=${nextInternal ? 1 : 0}`);
      await loadSummary(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle is_internal');
    }
  };

  const handleCleanupBandit = async () => {
    if (!token.trim()) return;
    setStatusMsg(null);
    try {
      const res = await api.cleanupInternalBandit(token.trim());
      setStatusMsg(
        `Cleaned ${res.removedPersonalScopes} personal bandit rows across ${res.internalProfileCount} internal profiles.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clean internal bandit rows');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="glass-stage rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#34D399]" />
            <div>
              <h1 className="font-display text-xl font-bold text-[#F3F1EC]">
                Founding Beta Funnel &amp; Isolation Admin (Read-Only Analytics)
              </h1>
              <p className="text-xs text-[#8E8E88]">
                Protected by Worker secret <code className="font-mono-tech text-[#34D399]">ADMIN_TOKEN</code> · Internal profiles excluded from all KPIs &amp; bandit learning
              </p>
            </div>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-white/12 bg-[#141518] px-3 py-1.5 text-xs font-semibold text-[#D4D4CE] hover:text-[#F3F1EC]"
            >
              Back to Studio
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadSummary(token);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/12 bg-[#0B0C0E] px-3 py-2">
            <Lock className="h-4 w-4 shrink-0 text-[#34D399]" />
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste ADMIN_TOKEN..."
              className="w-full bg-transparent text-sm text-[#F3F1EC] placeholder-[#5F605C] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-aurora inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {summary ? 'Refresh KPIs' : 'Unlock Funnel'}
          </button>
          {summary && (
            <button
              type="button"
              onClick={() => void handleCleanupBandit()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#141518] px-3 py-2 text-xs font-semibold text-[#D4D4CE] hover:border-emerald-400/50"
            >
              <Trash2 className="h-3.5 w-3.5 text-[#34D399]" />
              Purge Internal Bandit Rows
            </button>
          )}
        </form>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2 text-xs text-emerald-200">
            {statusMsg}
          </div>
        )}
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-card rounded-2xl p-4">
              <div className="text-[11px] text-[#8E8E88]">External Beta Profiles</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#F3F1EC]">
                {summary.totals.externalProfiles}
              </div>
              <div className="text-[10px] text-[#34D399]">
                {summary.totals.foundingMembers}/{summary.foundingBeta.foundingMembersCap} Founding · {summary.totals.internalProfiles} internal
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="text-[11px] text-[#8E8E88]">Starts → 5m → Completed</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#34D399]">
                {summary.totals.sessionStarts} → {summary.totals.fiveMinMarks} → {summary.totals.sessionsCompleted}
              </div>
              <div className="text-[10px] text-[#8E8E88]">
                {summary.totals.completionRatePct}% completion · {summary.totals.visits} visits
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="text-[11px] text-[#8E8E88]">Return Cohorts (D1 / D3 / D7)</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#F3F1EC]">
                {summary.totals.returnD1} / {summary.totals.returnD3} / {summary.totals.returnD7}
              </div>
              <div className="text-[10px] text-[#8E8E88]">External returning profiles</div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="text-[11px] text-[#8E8E88]">Price Reservations &amp; Referrals</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#F3F1EC]">
                {summary.totals.reservations} reserved
              </div>
              <div className="text-[10px] text-[#34D399]">
                {summary.totals.referralsQualified} rewarded ({summary.totals.referralsPending} pending) · ${(summary.totals.accruedCommissionCents / 100).toFixed(2)}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#F3F1EC]">
                <Activity className="h-4 w-4 text-[#34D399]" />
                Daily External Funnel
              </h2>
              <div className="flex flex-wrap gap-2 text-[11px]">
                {summary.reservationTiers.map((t) => (
                  <span
                    key={t.priceTier}
                    className="rounded-md border border-emerald-400/35 bg-[#0B0C0E] px-2 py-0.5 font-mono-tech text-[#34D399]"
                  >
                    {t.priceTier}: {t.count}
                  </span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-mono-tech text-[10px] uppercase text-[#8E8E88]">
                    <th className="py-2 pr-3">Day</th>
                    <th className="py-2 pr-3">Visits</th>
                    <th className="py-2 pr-3">Starts</th>
                    <th className="py-2 pr-3">5 Min</th>
                    <th className="py-2 pr-3">Done</th>
                    <th className="py-2 pr-3">D1</th>
                    <th className="py-2 pr-3">D3</th>
                    <th className="py-2 pr-3">D7</th>
                    <th className="py-2">Reserved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] font-mono-tech">
                  {summary.daily.map((d) => (
                    <tr key={d.day} className="text-[#D4D4CE]">
                      <td className="py-2 pr-3 text-[#F3F1EC]">{d.day}</td>
                      <td className="py-2 pr-3">{d.visits}</td>
                      <td className="py-2 pr-3">{d.sessionStarts}</td>
                      <td className="py-2 pr-3">{d.fiveMinMarks}</td>
                      <td className="py-2 pr-3 text-[#34D399]">{d.sessionsCompleted}</td>
                      <td className="py-2 pr-3">{d.returnD1}</td>
                      <td className="py-2 pr-3">{d.returnD3}</td>
                      <td className="py-2 pr-3">{d.returnD7}</td>
                      <td className="py-2">{d.reservations}</td>
                    </tr>
                  ))}
                  {summary.daily.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-4 text-center text-[#8E8E88]">
                        No external beta events recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#F3F1EC]">UTM &amp; Referral Channels</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-mono-tech text-[10px] uppercase text-[#8E8E88]">
                    <th className="py-2 pr-3">UTM Source</th>
                    <th className="py-2 pr-3">UTM Campaign</th>
                    <th className="py-2 pr-3">Ref Code</th>
                    <th className="py-2 pr-3">Visits</th>
                    <th className="py-2 pr-3">Starts</th>
                    <th className="py-2 pr-3">Completed</th>
                    <th className="py-2">Reserved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] font-mono-tech">
                  {summary.utmBreakdown.map((u, idx) => (
                    <tr key={`${u.utmSource}-${u.utmCampaign}-${u.refCode}-${idx}`} className="text-[#D4D4CE]">
                      <td className="py-2 pr-3 text-[#F3F1EC]">{u.utmSource}</td>
                      <td className="py-2 pr-3">{u.utmCampaign}</td>
                      <td className="py-2 pr-3 text-[#34D399]">{u.refCode}</td>
                      <td className="py-2 pr-3">{u.visits}</td>
                      <td className="py-2 pr-3">{u.sessionStarts}</td>
                      <td className="py-2 pr-3">{u.sessionsCompleted}</td>
                      <td className="py-2">{u.reservations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#F3F1EC]">
              Profile Internal Isolation Toggle (`is_internal`)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-mono-tech text-[10px] uppercase text-[#8E8E88]">
                    <th className="py-2 pr-3">Profile</th>
                    <th className="py-2 pr-3">Cohort / Source</th>
                    <th className="py-2 pr-3">Sessions</th>
                    <th className="py-2 pr-3">Plan / Badge</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {summary.profiles.map((p) => (
                    <tr key={p.id} className="text-[#D4D4CE]">
                      <td className="py-2 pr-3 font-mono-tech text-[11px] text-[#F3F1EC]">
                        {p.id}
                        {p.occupationLabel ? (
                          <div className="text-[10px] text-[#8E8E88]">{p.occupationLabel}</div>
                        ) : null}
                      </td>
                      <td className="py-2 pr-3 text-[11px]">
                        {p.ageBand} · {p.role}
                        <div className="font-mono-tech text-[10px] text-[#8E8E88]">
                          {p.utmSource || 'direct'} {p.utmCampaign ? `/ ${p.utmCampaign}` : ''}
                        </div>
                      </td>
                      <td className="py-2 pr-3 font-mono-tech">
                        {p.completedCount}/{p.sessionCount}
                      </td>
                      <td className="py-2 pr-3 font-mono-tech text-[11px]">
                        {p.planTier} ({p.proSource || 'none'})
                        {p.foundingMemberNumber ? (
                          <div className="text-[#34D399]">FM #{p.foundingMemberNumber}</div>
                        ) : null}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] ${
                            p.isInternal
                              ? 'border border-white/15 bg-[#141518] text-[#8E8E88]'
                              : 'bg-emerald-500/15 text-[#34D399]'
                          }`}
                        >
                          {p.isInternal ? 'Internal (Hidden)' : 'External Beta'}
                        </span>
                      </td>
                      <td className="py-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleInternal(p.id, !p.isInternal)}
                          className="rounded-lg border border-white/15 bg-[#141518] px-2.5 py-1 text-[11px] font-semibold text-[#F3F1EC] hover:border-emerald-400/50"
                        >
                          {p.isInternal ? 'Mark External' : 'Mark Internal'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
