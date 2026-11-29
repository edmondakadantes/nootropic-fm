/**
 * Founding Beta, Internal Profile Isolation, Funnel Telemetry,
 * Session Completion Lifecycle & Affiliate Referral Program Audit Suite
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const workerModule = await import('../dist/nootropic_fm/index.js');
const worker = workerModule.default;

function createInMemoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  const migDir = path.join(ROOT, 'migrations');
  const migFiles = fs
    .readdirSync(migDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of migFiles) {
    const sql = fs.readFileSync(path.join(migDir, file), 'utf8');
    sqlite.exec(sql);
  }

  function createBoundStmt(sql, boundValues = []) {
    const normParams = boundValues.map((v) => (v === undefined ? null : v));
    const hasResultRows = /\b(SELECT|RETURNING|PRAGMA)\b/i.test(sql);
    return {
      bind(...vals) {
        return createBoundStmt(sql, vals);
      },
      async first(colName) {
        const stmt = sqlite.prepare(sql);
        const row = stmt.get(...normParams) ?? null;
        if (!row) return null;
        if (colName) return row[colName] ?? null;
        return row;
      },
      async all() {
        const stmt = sqlite.prepare(sql);
        if (hasResultRows) {
          const rows = stmt.all(...normParams);
          return { results: rows, success: true, meta: {} };
        }
        const info = stmt.run(...normParams);
        return { results: [], success: true, meta: { changes: Number(info.changes ?? 0) } };
      },
      async run() {
        const stmt = sqlite.prepare(sql);
        if (hasResultRows) {
          const rows = stmt.all(...normParams);
          return { results: rows, success: true, meta: { changes: rows.length } };
        }
        const info = stmt.run(...normParams);
        return { success: true, meta: { changes: Number(info.changes ?? 0) } };
      },
    };
  }

  return {
    _sqlite: sqlite,
    prepare(sql) {
      return createBoundStmt(sql, []);
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) {
        out.push(await s.all());
      }
      return out;
    },
    async exec(sql) {
      sqlite.exec(sql);
      return { count: 1, duration: 0 };
    },
  };
}

function createExecCtx() {
  const pending = [];
  return {
    waitUntil(p) {
      pending.push(Promise.resolve(p).catch(() => {}));
    },
    passThroughOnException() {},
    async flush() {
      await Promise.all(pending);
    },
  };
}

async function hmacSha256Hex(secret, msg) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

test('1. Founding Beta auto-grants Pro (pro_source=founding_beta), assigns <=100 Founding Member badges, and expires cleanly post-beta', async () => {
  const dbConn = createInMemoryD1();
  const betaEnd = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
  const env = {
    DB: dbConn,
    APP_ENV: 'test',
    ADMIN_TOKEN: 'secret-admin-token-xyz-999',
    FOUNDING_BETA_START: '2026-11-29T00:00:00.000Z',
    FOUNDING_BETA_END: betaEnd,
  };
  const ctx = createExecCtx();

  // Verify GET /api/config exposes Founding Beta metadata
  const cfgRes = await worker.fetch(new Request('https://app.nootropic.fm/api/config'), env, ctx);
  assert.equal(cfgRes.status, 200);
  const cfgJson = await cfgRes.json();
  assert.equal(cfgJson.config.foundingBeta.active, true);
  assert.equal(cfgJson.config.foundingBeta.foundingMembersCap, 100);

  // Create external profile #1
  const p1Res = await worker.fetch(
    new Request('https://app.nootropic.fm/api/profile', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.10',
        'x-device-id': 'dev_ext_1',
      },
      body: JSON.stringify({
        age: 29,
        role: 'knowledge_worker',
        occupationLabel: 'Software Engineer',
        researchConsent: true,
        utmSource: 'discord',
        utmCampaign: 'beta_devs',
      }),
    }),
    env,
    ctx
  );
  assert.equal(p1Res.status, 200);
  const p1Json = await p1Res.json();
  assert.equal(p1Json.profile.planTier, 'pro');
  assert.equal(p1Json.profile.proSource, 'founding_beta');
  assert.equal(p1Json.profile.proUntil, betaEnd);
  assert.equal(p1Json.profile.foundingMemberNumber, 1);
  assert.match(p1Json.profile.referralCode, /^NFM[A-Z0-9]+$/);
  assert.equal(p1Json.profile.isInternal, false);

  // Simulate 100 existing Founding Members already issued -> #101 still gets free beta Pro, but NO badge #101
  dbConn._sqlite
    .prepare(
      `INSERT INTO profiles (id, age, age_band, role, texture_pref, noise_sensitivity, default_device, primary_challenge, research_consent, is_internal, founding_member_number, created_at, updated_at)
       VALUES (?, 30, '25-34', 'other', 'warm_organic', 'medium', 'headphones', 'distraction', 1, 0, ?, ?, ?)`
    )
    .run('anon_seed_hundred', 100, new Date().toISOString(), new Date().toISOString());
  for (let i = 2; i <= 99; i++) {
    dbConn._sqlite
      .prepare(
        `INSERT INTO profiles (id, age, age_band, role, texture_pref, noise_sensitivity, default_device, primary_challenge, research_consent, is_internal, founding_member_number, created_at, updated_at)
         VALUES (?, 30, '25-34', 'other', 'warm_organic', 'medium', 'headphones', 'distraction', 1, 0, ?, ?, ?)`
      )
      .run(`anon_seed_${i}`, i, new Date().toISOString(), new Date().toISOString());
  }

  const p101Res = await worker.fetch(
    new Request('https://app.nootropic.fm/api/profile', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.11',
        'x-device-id': 'dev_ext_101',
      },
      body: JSON.stringify({ age: 27, role: 'student', researchConsent: true }),
    }),
    env,
    ctx
  );
  const p101Json = await p101Res.json();
  assert.equal(p101Json.profile.planTier, 'pro');
  assert.equal(p101Json.profile.foundingMemberNumber, null, 'Founding Member badge must strictly cap at 100 external users');

  // Expired beta window grants free tier with zero Pro entitlement
  const postBetaEnv = { ...env, FOUNDING_BETA_END: '2020-01-01T00:00:00.000Z' };
  const pPostRes = await worker.fetch(
    new Request('https://app.nootropic.fm/api/profile', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.12',
        'x-device-id': 'dev_post_beta',
      },
      body: JSON.stringify({ age: 31, role: 'creative', researchConsent: true }),
    }),
    postBetaEnv,
    ctx
  );
  const pPostJson = await pPostRes.json();
  assert.equal(pPostJson.profile.planTier, 'free');
  assert.equal(pPostJson.profile.proSource, null);
  assert.equal(pPostJson.profile.foundingMemberNumber, null);
});

test('2. is_internal profiles are excluded from bandit_stats, /api/insights, /api/intelligence/cohorts, and /api/admin/funnel, with working toggle', async () => {
  const dbConn = createInMemoryD1();
  const env = {
    DB: dbConn,
    APP_ENV: 'test',
    ADMIN_TOKEN: 'admin-tok-test-42',
    FOUNDING_BETA_END: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
  };
  const ctx = createExecCtx();
  const origFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ esearchresult: { idlist: [] }, results: [] }), { status: 200 });

    // Create internal founder profile using ADMIN_TOKEN + isInternal: true
    const intRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '198.51.100.1',
          'x-admin-token': env.ADMIN_TOKEN,
          'x-device-id': 'dev_founder',
        },
        body: JSON.stringify({ age: 34, role: 'entrepreneur', researchConsent: true, isInternal: true }),
      }),
      env,
      ctx
    );
    const { profile: intProfile, profileToken: intTok } = await intRes.json();
    assert.equal(intProfile.isInternal, true);
    assert.equal(intProfile.planTier, 'free', 'Internal profiles do not consume Founding Beta Pro/Member spots');
    assert.equal(intProfile.foundingMemberNumber, null);

    // Internal user runs + completes + rates a session
    const sStart = await worker.fetch(
      new Request('https://app.nootropic.fm/api/protocol/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-profile-token': intTok, 'cf-connecting-ip': '198.51.100.1' },
        body: JSON.stringify({
          profileId: intProfile.id,
          currentState: 'distracted',
          baselineScore: 2,
          targetState: 'deep_flow',
          environment: 'office',
          device: 'headphones',
          durationMin: 25,
        }),
      }),
      env,
      ctx
    );
    const { recommendation: intRec } = await sStart.json();

    const sDebrief = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/debrief', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.1' },
        body: JSON.stringify({
          sessionId: intRec.sessionId,
          postScore: 5,
          workedRating: 'yes',
          actualDurationSec: 1200,
          liveAdjustments: [],
        }),
      }),
      env,
      ctx
    );
    assert.equal(sDebrief.status, 200);
    await ctx.flush();

    // Verify ZERO rows written to bandit_stats or funnel_events by internal profile
    const banditCnt = dbConn._sqlite.prepare('SELECT COUNT(*) AS c FROM bandit_stats').get().c;
    const funnelCnt = dbConn._sqlite.prepare('SELECT COUNT(*) AS c FROM funnel_events WHERE is_internal = 0').get().c;
    assert.equal(banditCnt, 0, 'Internal profiles must write 0 rows into bandit_stats');
    assert.equal(funnelCnt, 0, 'Internal profiles must write 0 rows into external funnel_events');

    // Public /api/insights must show 0 profiles & 0 sessions
    const insRes = await worker.fetch(new Request('https://app.nootropic.fm/api/insights'), env, ctx);
    const insJson = await insRes.json();
    assert.equal(insJson.insights.totalProfiles, 0);
    assert.equal(insJson.insights.totalSessions, 0);

    // Unauthorized request to /api/admin/funnel returns 401
    const unauthAdmin = await worker.fetch(new Request('https://app.nootropic.fm/api/admin/funnel'), env, ctx);
    assert.equal(unauthAdmin.status, 401);

    // Authorized ADMIN_TOKEN inspects and flips is_internal
    const toggleRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/admin/profile-internal', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-token': env.ADMIN_TOKEN },
        body: JSON.stringify({ profileId: intProfile.id, isInternal: false }),
      }),
      env,
      ctx
    );
    assert.equal(toggleRes.status, 200);
    const toggledRow = dbConn._sqlite.prepare('SELECT is_internal FROM profiles WHERE id = ?').get(intProfile.id);
    assert.equal(toggledRow.is_internal, 0);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('3. Session completion lifecycle fixes "1 of 57": timer_end & milestone_90 complete sessions AND remain debriefable once', async () => {
  const dbConn = createInMemoryD1();
  const env = {
    DB: dbConn,
    APP_ENV: 'test',
    ADMIN_TOKEN: 'admin-tok-test-42',
    FOUNDING_BETA_END: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
  };
  const ctx = createExecCtx();
  const origFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ esearchresult: { idlist: [] }, results: [] }), { status: 200 });

    const profRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.55', 'x-device-id': 'dev_complete_1' },
        body: JSON.stringify({ age: 26, role: 'student', researchConsent: true }),
      }),
      env,
      ctx
    );
    const { profile, profileToken } = await profRes.json();

    const startRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/protocol/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-profile-token': profileToken, 'cf-connecting-ip': '203.0.113.55' },
        body: JSON.stringify({
          profileId: profile.id,
          currentState: 'distracted',
          baselineScore: 2,
          targetState: 'deep_flow',
          environment: 'study',
          device: 'headphones',
          durationMin: 25,
        }),
      }),
      env,
      ctx
    );
    const { recommendation: rec } = await startRes.json();

    // Short 15s manual finish must NOT count as completed
    const tooShort = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/complete', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.55' },
        body: JSON.stringify({ sessionId: rec.sessionId, actualDurationSec: 15, completedReason: 'manual_finish' }),
      }),
      env,
      ctx
    );
    const tooShortJson = await tooShort.json();
    assert.equal(tooShortJson.completed, false);

    // Genuine 25-min timer_end completes the session immediately even before Debrief submission
    const completeRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/complete', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.55' },
        body: JSON.stringify({ sessionId: rec.sessionId, actualDurationSec: 1500, completedReason: 'timer_end' }),
      }),
      env,
      ctx
    );
    const completeJson = await completeRes.json();
    assert.equal(completeJson.completed, true);

    const sesAfterComplete = dbConn._sqlite
      .prepare('SELECT status, is_completed, worked_rating FROM sessions WHERE id = ?')
      .get(rec.sessionId);
    assert.equal(sesAfterComplete.status, 'completed');
    assert.equal(sesAfterComplete.is_completed, 1);
    assert.equal(sesAfterComplete.worked_rating, null);

    // Subsequent first explicit Debrief submission MUST succeed (NOT 409!)
    const debrief1 = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/debrief', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.55' },
        body: JSON.stringify({
          sessionId: rec.sessionId,
          postScore: 4,
          workedRating: 'yes',
          actualDurationSec: 1500,
          liveAdjustments: [],
        }),
      }),
      env,
      ctx
    );
    assert.equal(debrief1.status, 200);

    // Duplicate second Debrief submission MUST return 409
    const debrief2 = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/debrief', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.55' },
        body: JSON.stringify({
          sessionId: rec.sessionId,
          postScore: 5,
          workedRating: 'yes',
          actualDurationSec: 1500,
          liveAdjustments: [],
        }),
      }),
      env,
      ctx
    );
    assert.equal(debrief2.status, 409);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('4. Referral attribution blocks self-referral & same-device farming, rewards +1 mo Pro strictly after completed session (max 6), and logs 30% Stripe commission ledger', async () => {
  const dbConn = createInMemoryD1();
  const betaEnd = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
  const webhookSecret = 'whsec_test_ref_commission_30pct';
  const env = {
    DB: dbConn,
    APP_ENV: 'test',
    ADMIN_TOKEN: 'admin-tok-ref-77',
    FOUNDING_BETA_END: betaEnd,
    STRIPE_WEBHOOK_SECRET: webhookSecret,
  };
  const ctx = createExecCtx();
  const origFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ esearchresult: { idlist: [] }, results: [] }), { status: 200 });

    // Referrer Alice signs up
    const aliceRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.100', 'x-device-id': 'dev_alice' },
        body: JSON.stringify({ age: 30, role: 'knowledge_worker', researchConsent: true }),
      }),
      env,
      ctx
    );
    const { profile: alice, profileToken: aliceToken } = await aliceRes.json();

    // Anti-abuse #1: Same device tries to self-refer using Alice's code -> MUST NOT create attribution
    const cloneRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.100', 'x-device-id': 'dev_alice' },
        body: JSON.stringify({ age: 25, role: 'student', researchConsent: true, refCode: alice.referralCode }),
      }),
      env,
      ctx
    );
    const { profile: cloneProf } = await cloneRes.json();
    assert.equal(cloneProf.referredByProfileId, null, 'Same-device referral must be blocked');

    // Legitimate friend Bob signs up with Alice's referralCode from different IP & device
    const bobRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200', 'x-device-id': 'dev_bob' },
        body: JSON.stringify({
          age: 28,
          role: 'student',
          researchConsent: true,
          refCode: alice.referralCode,
          utmSource: 'discord',
          utmCampaign: 'beta_students',
        }),
      }),
      env,
      ctx
    );
    const { profile: bob, profileToken: bobToken } = await bobRes.json();
    assert.equal(bob.referredByProfileId, alice.id);

    // Bob starts a 25m session -> incomplete session does NOT unlock +1 month yet
    const bobStart = await worker.fetch(
      new Request('https://app.nootropic.fm/api/protocol/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-profile-token': bobToken, 'cf-connecting-ip': '203.0.113.200' },
        body: JSON.stringify({
          profileId: bob.id,
          currentState: 'distracted',
          baselineScore: 2,
          targetState: 'deep_flow',
          environment: 'study',
          device: 'headphones',
          durationMin: 25,
        }),
      }),
      env,
      ctx
    );
    const { recommendation: bobRec } = await bobStart.json();

    // Complete 120s (<240s) -> attribution stays pending
    await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/complete', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
        body: JSON.stringify({ sessionId: bobRec.sessionId, actualDurationSec: 120, completedReason: 'timer_end' }),
      }),
      env,
      ctx
    );
    await ctx.flush();
    const aliceMid = dbConn._sqlite.prepare('SELECT referral_pro_months_earned FROM profiles WHERE id = ?').get(alice.id);
    assert.equal(aliceMid.referral_pro_months_earned, 0, 'Short <240s session must NOT award referral month');

    // Bob completes a genuine full session (1500s) -> awards +1 month Pro to Alice (extending past betaEnd!)
    const bobDone = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/complete', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
        body: JSON.stringify({ sessionId: bobRec.sessionId, actualDurationSec: 1500, completedReason: 'timer_end' }),
      }),
      env,
      ctx
    );
    const bobDoneJson = await bobDone.json();
    assert.equal(bobDoneJson.referralAwarded, true);

    const aliceAfter = dbConn._sqlite
      .prepare('SELECT pro_until, pro_source, referral_pro_months_earned FROM profiles WHERE id = ?')
      .get(alice.id);
    assert.equal(aliceAfter.referral_pro_months_earned, 1);
    assert.equal(aliceAfter.pro_source, 'referral');
    assert.ok(Date.parse(aliceAfter.pro_until) >= Date.parse(betaEnd) + 29 * 86400 * 1000);

    // Bob pays $9.99 (999 cents) via Stripe webhook within first 12 months -> 30% commission = 300 cents ledger entry!
    const whPayload = JSON.stringify({
      id: 'evt_ref_comm_001',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_ref_001',
          client_reference_id: bob.id,
          customer: 'cus_bob_01',
          subscription: 'sub_bob_01',
          amount_total: 999,
          currency: 'usd',
          metadata: { profile_id: bob.id, plan: 'monthly' },
        },
      },
    });
    const tsSec = Math.floor(Date.now() / 1000);
    const sig = await hmacSha256Hex(webhookSecret, `${tsSec}.${whPayload}`);
    const whRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/billing/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${tsSec},v1=${sig}` },
        body: whPayload,
      }),
      env,
      ctx
    );
    assert.equal(whRes.status, 200);

    // Check Alice's /api/referrals/me summary shows +1 mo Pro AND $3.00 (300 cents) accrued commission
    const refSummaryRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/referrals/me', {
        headers: { 'x-profile-token': aliceToken },
      }),
      env,
      ctx
    );
    assert.equal(refSummaryRes.status, 200);
    const { summary } = await refSummaryRes.json();
    assert.equal(summary.qualifiedCount, 1);
    assert.equal(summary.proMonthsEarned, 1);
    assert.equal(summary.commissionBalanceCents, 300);

    // Reservation + Funnel Admin check
    const reserveRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/beta/reserve-price', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.200' },
        body: JSON.stringify({
          email: 'bob@example.com',
          priceTier: 'founder_39_yr',
          profileId: bob.id,
          utmSource: 'discord',
          utmCampaign: 'beta_students',
          refCode: alice.referralCode,
          consentAccepted: true,
        }),
      }),
      env,
      ctx
    );
    assert.equal(reserveRes.status, 200);

    const adminRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/admin/funnel', {
        headers: { 'x-admin-token': env.ADMIN_TOKEN },
      }),
      env,
      ctx
    );
    assert.equal(adminRes.status, 200);
    const adminJson = await adminRes.json();
    assert.equal(adminJson.summary.totals.reservations, 1);
    assert.equal(adminJson.summary.totals.referralsQualified, 1);
    assert.equal(adminJson.summary.totals.accruedCommissionCents, 300);
    assert.ok(adminJson.summary.totals.sessionsCompleted >= 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('5. Enforces 6-month referral cap, 365-day commission cutoff, auth-token self-referral block, unique Founding Member slot reuse, eph_->ses_ funnel dedup & admin isolation', async () => {
  const dbConn = createInMemoryD1();
  const webhookSecret = 'whsec_test_cap_365';
  const betaEnd = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
  const env = {
    DB: dbConn,
    APP_ENV: 'test',
    ADMIN_TOKEN: 'admin-cap-test-77',
    STRIPE_WEBHOOK_SECRET: webhookSecret,
    FOUNDING_BETA_START: '2026-11-29T00:00:00.000Z',
    FOUNDING_BETA_END: betaEnd,
  };
  const ctx = createExecCtx();
  const origFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ esearchresult: { idlist: [] }, results: [] }), { status: 200 });

    // Create referrer Alice
    const aliceRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '203.0.113.10',
          'x-device-id': 'dev_alice_cap',
        },
        body: JSON.stringify({ age: 30, role: 'knowledge_worker', researchConsent: true }),
      }),
      env,
      ctx
    );
    const { profile: alice, profileToken: aliceTok } = await aliceRes.json();

    // Self-referral using Alice's own token header from a different IP/device MUST be blocked
    const selfTokRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '198.51.100.250',
          'x-device-id': 'dev_diff_1',
          'x-profile-token': aliceTok,
        },
        body: JSON.stringify({ age: 29, role: 'student', researchConsent: true, refCode: alice.referralCode }),
      }),
      env,
      ctx
    );
    const selfTokJson = await selfTokRes.json();
    assert.equal(selfTokJson.profile.referredByProfileId, null, 'Authenticated self-referral must be blocked even across IPs');

    // Refer 7 distinct external friends who each complete a 25-min session:
    // Friends 1..6 reward +1 mo Pro each (cap 6); Friend 7 MUST NOT grant month 7!
    for (let i = 1; i <= 7; i++) {
      const fRes = await worker.fetch(
        new Request('https://app.nootropic.fm/api/profile', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'cf-connecting-ip': `198.51.100.${50 + i}`,
            'x-device-id': `dev_friend_${i}`,
          },
          body: JSON.stringify({
            age: 25 + i,
            role: 'student',
            researchConsent: true,
            refCode: alice.referralCode,
          }),
        }),
        env,
        ctx
      );
      const { profile: friend } = await fRes.json();
      assert.equal(friend.referredByProfileId, alice.id);

      const sStart = await worker.fetch(
        new Request('https://app.nootropic.fm/api/protocol/start', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': `198.51.100.${50 + i}` },
          body: JSON.stringify({
            profileId: friend.id,
            currentState: 'distracted',
            baselineScore: 2,
            targetState: 'deep_flow',
            environment: 'study',
            device: 'headphones',
            durationMin: 25,
          }),
        }),
        env,
        ctx
      );
      const { recommendation: rec } = await sStart.json();

      const doneRes = await worker.fetch(
        new Request('https://app.nootropic.fm/api/session/complete', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': `198.51.100.${50 + i}` },
          body: JSON.stringify({ sessionId: rec.sessionId, actualDurationSec: 1500, completedReason: 'timer_end' }),
        }),
        env,
        ctx
      );
      const doneJson = await doneRes.json();
      if (i <= 6) {
        assert.equal(doneJson.referralAwarded, true, `Friend #${i} should award +1 month Pro`);
      } else {
        assert.equal(doneJson.referralAwarded, false, 'Friend #7 must respect 6-month referral cap');
      }
    }

    const aliceRow = dbConn._sqlite
      .prepare('SELECT referral_pro_months_earned FROM profiles WHERE id = ?')
      .get(alice.id);
    assert.equal(aliceRow.referral_pro_months_earned, 6);

    const attrStatuses = dbConn._sqlite
      .prepare('SELECT status, COUNT(*) AS cnt FROM referral_attributions WHERE referrer_profile_id = ? GROUP BY status')
      .all(alice.id);
    const statusMap = Object.fromEntries(attrStatuses.map((r) => [r.status, Number(r.cnt)]));
    assert.equal(statusMap.rewarded, 6);
    assert.equal(statusMap.capped, 1);

    // 366-day cutoff: backdate friend #1's created_at to 366 days ago, fire invoice.paid -> 0 commission!
    const friend1Attr = dbConn._sqlite
      .prepare('SELECT referred_profile_id FROM referral_attributions WHERE referrer_profile_id = ? ORDER BY created_at ASC LIMIT 1')
      .get(alice.id);
    const oldCreated = new Date(Date.now() - 366 * 86400 * 1000).toISOString();
    dbConn._sqlite.prepare('UPDATE profiles SET created_at = ? WHERE id = ?').run(oldCreated, friend1Attr.referred_profile_id);

    const oldWhPayload = JSON.stringify({
      id: 'evt_old_366d',
      type: 'invoice.paid',
      data: {
        object: {
          id: 'in_old_366d',
          customer: 'cus_old',
          subscription: 'sub_old',
          amount_paid: 3900,
          currency: 'usd',
          metadata: { profile_id: friend1Attr.referred_profile_id },
        },
      },
    });
    const tsSec = Math.floor(Date.now() / 1000);
    const oldSig = await hmacSha256Hex(webhookSecret, `${tsSec}.${oldWhPayload}`);
    const oldWhRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/billing/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'stripe-signature': `t=${tsSec},v1=${oldSig}` },
        body: oldWhPayload,
      }),
      env,
      ctx
    );
    assert.equal(oldWhRes.status, 200);
    const commAfterOld = dbConn._sqlite.prepare('SELECT COUNT(*) AS cnt FROM referral_commissions').get().cnt;
    assert.equal(commAfterOld, 0, 'Payments > 365 days after friend signup must accrue 0 commission');

    // Founding Member #1..#100 uniqueness: seed remaining slots up to #100, flip slot #50 internal, ensure next signup takes #50 (never duplicate #100!)
    const usedRes = dbConn._sqlite.prepare('SELECT founding_member_number FROM profiles WHERE founding_member_number IS NOT NULL').all();
    const usedSet = new Set(usedRes.map((r) => Number(r.founding_member_number)));
    let targetFlipId = null;
    for (let n = 1; n <= 100; n++) {
      if (!usedSet.has(n)) {
        const pid = `anon_slot_${n}`;
        if (n === 50) targetFlipId = pid;
        dbConn._sqlite
          .prepare(
            `INSERT INTO profiles (id, age, age_band, role, texture_pref, noise_sensitivity, default_device, primary_challenge, research_consent, is_internal, founding_member_number, created_at, updated_at)
             VALUES (?, 30, '25-34', 'other', 'warm_organic', 'medium', 'headphones', 'distraction', 1, 0, ?, ?, ?)`
          )
          .run(pid, n, new Date().toISOString(), new Date().toISOString());
      }
    }
    assert.ok(targetFlipId);
    await worker.fetch(
      new Request('https://app.nootropic.fm/api/admin/profile-internal', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-token': env.ADMIN_TOKEN },
        body: JSON.stringify({ profileId: targetFlipId, isInternal: true }),
      }),
      env,
      ctx
    );
    const replacementRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.210', 'x-device-id': 'dev_slot_50_repl' },
        body: JSON.stringify({ age: 33, role: 'creative', researchConsent: true }),
      }),
      env,
      ctx
    );
    const replacementJson = await replacementRes.json();
    assert.equal(replacementJson.profile.foundingMemberNumber, 50, 'Must fill freed external badge slot #50 instead of duplicating #100');

    // Verify eph_ -> ses_ funnel dedup on /api/session/claim-profile
    const ephSid = 'eph_quick_dedup_99';
    for (const evt of ['session_start', 'five_min', 'session_complete']) {
      await worker.fetch(
        new Request('https://app.nootropic.fm/api/funnel/track', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.222' },
          body: JSON.stringify({ eventType: evt, sessionId: ephSid, utmSource: 'discord', utmCampaign: 'beta_devs' }),
        }),
        env,
        ctx
      );
    }
    const claimRes = await worker.fetch(
      new Request('https://app.nootropic.fm/api/session/claim-profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.222', 'x-device-id': 'dev_claim_dedup' },
        body: JSON.stringify({
          occupationLabel: 'Developer',
          age: 29,
          currentState: 'distracted',
          targetState: 'deep_flow',
          environment: 'office',
          device: 'headphones',
          plannedDurationMin: 25,
          actualDurationSec: 1500,
          armId: 'beta-focus-16hz',
          armName: 'Beta Focus 16 Hz',
          musicGenre: 'lofi_keys',
          energyTier: 'focus',
          acousticParams: {},
          citedStudyIds: [],
          isCompleted: true,
          sourceSessionId: ephSid,
          utmSource: 'discord',
          utmCampaign: 'beta_devs',
        }),
      }),
      env,
      ctx
    );
    assert.equal(claimRes.status, 200);
    const claimJson = await claimRes.json();
    const dedupCounts = dbConn._sqlite
      .prepare('SELECT event_type, COUNT(*) AS cnt FROM funnel_events WHERE session_id = ? GROUP BY event_type')
      .all(claimJson.sessionId);
    const dMap = Object.fromEntries(dedupCounts.map((r) => [r.event_type, Number(r.cnt)]));
    assert.equal(dMap.session_start, 1);
    assert.equal(dMap.five_min, 1);
    assert.equal(dMap.session_complete, 1);
    const leftoverEph = dbConn._sqlite.prepare('SELECT COUNT(*) AS cnt FROM funnel_events WHERE session_id = ?').get(ephSid).cnt;
    assert.equal(leftoverEph, 0, 'Original eph_ funnel rows should transfer cleanly without duplicates');

    // Reserve with claimed profile, then toggle profile internal -> reservation excluded from admin KPIs
    await worker.fetch(
      new Request('https://app.nootropic.fm/api/beta/reserve-price', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.222' },
        body: JSON.stringify({
          email: 'claimed_tester@example.com',
          priceTier: 'founder_4_99_mo',
          profileId: claimJson.profile.id,
          consentAccepted: true,
        }),
      }),
      env,
      ctx
    );
    await worker.fetch(
      new Request('https://app.nootropic.fm/api/admin/profile-internal', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-token': env.ADMIN_TOKEN },
        body: JSON.stringify({ profileId: claimJson.profile.id, isInternal: true }),
      }),
      env,
      ctx
    );
    const adminAfterFlip = await worker.fetch(
      new Request('https://app.nootropic.fm/api/admin/funnel', {
        headers: { 'x-admin-token': env.ADMIN_TOKEN },
      }),
      env,
      ctx
    );
    const adminFlipJson = await adminAfterFlip.json();
    assert.equal(adminFlipJson.summary.totals.reservations, 0, 'Internal profile reservations must be excluded');
  } finally {
    globalThis.fetch = origFetch;
  }
});
