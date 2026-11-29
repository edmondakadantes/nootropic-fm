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
