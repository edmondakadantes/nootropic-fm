/**
 * Headless Edge E2E Audit for Founding Beta, 1-Click First Session,
 * Post-Session Claim + Debrief Sync, Referrals, Read-Only Admin UI, & Daylight/Night WCAG.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function findEdgeExecutable() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

test('Headless Edge E2E: Founding Beta banner, reservation modal, 1-click session without 5m lockout, post-session claim+debrief sync, & ?view=admin UI', async (t) => {
  const edgePath = findEdgeExecutable();
  if (!edgePath) {
    t.skip('Edge/Chrome binary not found');
    return;
  }

  const distDir = path.join(ROOT, 'dist', 'client');
  const mimeMap = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json',
  };

  const betaEndsAt = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
  const funnelCalls = [];
  const reservationCalls = [];
  const claimCalls = [];
  const debriefCalls = [];
  const internalToggleCalls = [];
  let savedProfile = null;
  let memberIsInternal = false;

  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/config') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(
        JSON.stringify({
          config: {
            regionRequiresOptIn: true,
            countryCode: 'RO',
            customLiveGenAvailable: false,
            lyriaRealtimeAvailable: false,
            workersAiCompilerAvailable: false,
            stripeBillingAvailable: false,
            musicProvider: 'cache_only',
            dailyCapMax: 0,
            dailyCapRemaining: 0,
            popularCustomVibes: [],
            foundingBeta: {
              active: true,
              startsAt: '2026-11-29T00:00:00.000Z',
              endsAt: betaEndsAt,
              foundingMembersCount: savedProfile ? 1 : 0,
              foundingMembersCap: 100,
            },
          },
        })
      );
      return;
    }

    if (cleanUrl === '/api/identity/me') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({ authenticated: Boolean(savedProfile), profile: savedProfile, pendingDebrief: null }));
      return;
    }

    if (cleanUrl === '/api/audio/catalog') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(
        JSON.stringify({
          tracksByGenre: {
            nootropic_trance: [],
            lofi_keys: [],
            deep_electronic: [],
            cinematic_strings: [],
            jazz_rhodes: [],
            acoustic_pluck: [],
            nature_rain: [],
            dub_reggae: [],
            ambient_space: [],
            solo_piano: [],
            bossa_nova: [],
          },
        })
      );
      return;
    }

    if (cleanUrl === '/api/voice/voices') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({ available: false, provider: 'none', voices: [] }));
      return;
    }

    if (cleanUrl === '/api/funnel/track' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', () => {
        funnelCalls.push(JSON.parse(body || '{}'));
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ ok: true }));
      });
      return;
    }

    if (cleanUrl === '/api/beta/reserve-price' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        reservationCalls.push(parsed);
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(
          JSON.stringify({
            ok: true,
            priceTier: parsed.priceTier,
            reservedAt: new Date().toISOString(),
          })
        );
      });
      return;
    }

    if (cleanUrl === '/api/session/claim-profile' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        claimCalls.push(parsed);
        savedProfile = {
          id: 'anon_beta_e2e_01',
          age: parsed.age ?? 29,
          ageBand: '25-34',
          gender: 'prefer_not_to_say',
          role: 'knowledge_worker',
          occupationLabel: parsed.occupationLabel || 'Developer',
          texturePref: 'warm_organic',
          noiseSensitivity: 'medium',
          defaultDevice: 'headphones',
          primaryChallenge: 'distraction',
          researchConsent: true,
          preferredModMult: 1.0,
          planTier: 'pro',
          proUntil: betaEndsAt,
          proSource: 'founding_beta',
          isInternal: false,
          referralCode: 'NFME2E0001',
          referredByProfileId: null,
          foundingMemberNumber: 1,
          referralProMonthsEarned: 0,
          utmSource: parsed.utmSource || 'discord',
          utmCampaign: parsed.utmCampaign || 'beta_devs',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(
          JSON.stringify({
            profile: savedProfile,
            profileToken: 'tok_e2e_beta_01',
            syncCode: 'NFM-E2E1-BETA',
            sessionId: 'ses_e2e_claimed_01',
          })
        );
      });
      return;
    }

    if (cleanUrl === '/api/session/debrief' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        debriefCalls.push(parsed);
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(
          JSON.stringify({
            ok: true,
            learningUpdate: {
              sessionId: parsed.sessionId,
              armId: 'beta-focus-16hz',
              armName: 'Beta Focus 16 Hz',
              cohortKey: '25-34|office|deep_flow|knowledge_worker|distracted',
              cohortLabel: '25-34 · Knowledge Worker',
              delta: Number(parsed.postScore ?? 4) - 2,
              reward: 0.9,
              cohortSuccessRatePct: 88,
              cohortTrials: 12,
              profileSuccessRatePct: 100,
              profileTrials: 1,
              wasControlTrial: false,
              preferredModMult: 1.0,
            },
          })
        );
      });
      return;
    }

    if (cleanUrl === '/api/referrals/me' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(
        JSON.stringify({
          summary: {
            referralCode: savedProfile?.referralCode || 'NFME2E0001',
            shareUrl: `https://app.nootropic.fm/?ref=${savedProfile?.referralCode || 'NFME2E0001'}`,
            foundingMemberNumber: 1,
            qualifiedCount: 0,
            pendingCount: 0,
            proMonthsEarned: 0,
            maxProMonths: 6,
            commissionBalanceCents: 0,
            recentAttributions: [],
            recentCommissions: [],
          },
        })
      );
      return;
    }

    if (cleanUrl === '/api/admin/funnel' && req.method === 'GET') {
      const tok = req.headers['x-admin-token'];
      if (tok !== 'test-admin-secret-ok') {
        res.writeHead(401, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ error: 'Unauthorized' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(
        JSON.stringify({
          summary: {
            foundingBeta: {
              active: true,
              startsAt: '2026-11-29T00:00:00.000Z',
              endsAt: betaEndsAt,
              foundingMembersCount: memberIsInternal ? 0 : 1,
              foundingMembersCap: 100,
            },
            totals: {
              externalProfiles: memberIsInternal ? 0 : 1,
              internalProfiles: memberIsInternal ? 24 : 23,
              foundingMembers: memberIsInternal ? 0 : 1,
              visits: funnelCalls.filter((x) => x.eventType === 'visit').length || 1,
              sessionStarts: funnelCalls.filter((x) => x.eventType === 'session_start').length || 1,
              fiveMinMarks: 0,
              sessionsCompleted: 0,
              completionRatePct: 0,
              returnD1: 0,
              returnD3: 0,
              returnD7: 0,
              reservations: reservationCalls.length,
              referralsPending: 0,
              referralsQualified: 0,
              accruedCommissionCents: 0,
            },
            daily: [
              {
                day: new Date().toISOString().slice(0, 10),
                visits: 1,
                uniqueVisitors: 1,
                sessionStarts: 1,
                fiveMinMarks: 0,
                sessionsCompleted: 0,
                returnD1: 0,
                returnD3: 0,
                returnD7: 0,
                reservations: reservationCalls.length,
              },
            ],
            utmBreakdown: [
              {
                utmSource: 'discord',
                utmCampaign: 'beta_devs',
                refCode: 'NFMALICE01',
                visits: 1,
                sessionStarts: 1,
                sessionsCompleted: 0,
                reservations: reservationCalls.length,
              },
            ],
            reservationTiers: reservationCalls.length
              ? [{ priceTier: 'founder_4_99_mo', count: reservationCalls.length }]
              : [],
            profiles: [
              {
                id: 'anon_beta_e2e_01',
                displayName: null,
                ageBand: '25-34',
                role: 'knowledge_worker',
                occupationLabel: 'Software Engineer',
                planTier: 'pro',
                proSource: 'founding_beta',
                proUntil: betaEndsAt,
                foundingMemberNumber: 1,
                referralCode: 'NFME2E0001',
                utmSource: 'discord',
                utmCampaign: 'beta_devs',
                sessionCount: 1,
                completedCount: 1,
                isInternal: memberIsInternal,
                createdAt: new Date().toISOString(),
              },
            ],
          },
        })
      );
      return;
    }

    if (cleanUrl === '/api/admin/profile-internal' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        internalToggleCalls.push(parsed);
        memberIsInternal = Boolean(parsed.isInternal);
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ ok: true, profileId: parsed.profileId, isInternal: memberIsInternal }));
      });
      return;
    }

    if (cleanUrl === '/api/protocol/start' && req.method === 'POST') {
      req.resume();
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(
          JSON.stringify({
            recommendation: {
              sessionId: 'ses_e2e_direct_studio_01',
              ephemeralMode: false,
              isControlTrial: false,
              isExploration: false,
              confidencePct: 90,
              cohortTrials: 4,
              cohortLabel: '25-34 · Knowledge Worker',
              currentState: 'distracted',
              baselineScore: 2,
              targetState: 'deep_flow',
              environment: 'office',
              device: 'headphones',
              plannedDurationMin: 25,
              safetyMode: false,
              safetyWarnings: [],
              audioSource: 'studio_library',
              fallbackCoreGenre: 'lofi_keys',
              rationale: '16 Hz beta AM focus.',
              personalizationSummary: ['190–4,500 Hz LR4'],
              formulaIngredients: [],
              arm: { id: 'beta-focus-16hz', name: 'Beta Focus 16 Hz', studyIds: ['woods_2024'] },
              params: {
                genre: 'lofi_keys',
                energyTier: 'focus',
                bpm: 108,
                modulationHz: 16,
                modulationDepth: 0.38,
                crossoverHz: 190,
                upperCrossoverHz: 4500,
                stereoAmSpread: true,
                speakerSafeEQ: false,
                binauralOffsetHz: 0,
                noiseColor: 'pink',
                noiseLevel: 0.07,
                harmonicMode: 'warm_min9',
                rootNoteHz: 146.83,
                pulseIntensity: 0.48,
                filterCutoffHz: 2600,
              },
              studies: [],
              livePubMedPapers: [],
            },
          })
        );
      });
      return;
    }

    if (cleanUrl.startsWith('/api/')) {
      req.resume();
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ ok: true }));
      });
      return;
    }

    const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    let filePath = path.resolve(distDir, relPath);
    if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeMap[ext] || 'application/octet-stream';
    const stat = fs.statSync(filePath);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': String(stat.size),
      Connection: 'close',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nfm-beta-e2e-'));

  let resolvePort;
  const cdpPortPromise = new Promise((res) => {
    resolvePort = res;
  });
  const child = spawn(
    edgePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-extensions',
      '--no-first-run',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  let stderrBuf = '';
  child.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString('utf8');
    const m = /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//.exec(stderrBuf);
    if (m) resolvePort(Number(m[1]));
  });

  try {
    const debugPort = await cdpPortPromise;
    let targets = null;
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`).catch(() => null);
      if (res?.ok) {
        const list = await res.json();
        if (list.some((x) => x.type === 'page')) {
          targets = list;
          break;
        }
      }
    }
    const pageTarget = targets.find((x) => x.type === 'page') ?? targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((r, rej) => {
      ws.addEventListener('open', r, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });

    let msgId = 0;
    const runtimeErrors = [];
    ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.method === 'Runtime.exceptionThrown') {
        runtimeErrors.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
      }
    });
    const sendCdp = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = ++msgId;
        const onMsg = (evt) => {
          const msg = JSON.parse(String(evt.data));
          if (msg.id === id) {
            ws.removeEventListener('message', onMsg);
            if (msg.error) rej(new Error(JSON.stringify(msg.error)));
            else res(msg.result);
          }
        };
        ws.addEventListener('message', onMsg);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const evalJs = async (expression) => {
      const out = await sendCdp('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (out.exceptionDetails) {
        throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text || 'Eval error');
      }
      return out.result?.value;
    };
    const waitUntil = async (expr, timeoutMs = 8000, desc = 'condition') => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const val = await evalJs(expr);
        if (val) return val;
        await new Promise((r) => setTimeout(r, 100));
      }
      throw new Error(`Timed out waiting for ${desc}`);
    };
    const setReactInputValue = async (selector, value) => {
      await evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error('Missing input: ' + ${JSON.stringify(selector)});
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, ${JSON.stringify(value)});
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
    };
    const assertAuditClean = async (label, scopeSelector = 'body') => {
      const report = await evalJs(`(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const parseRgba = (str) => {
          const m = /rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/.exec(str || '');
          if (!m) return null;
          return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
        };
        const lum = ({ r, g, b }) => {
          const f = (c) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const contrast = (c1, c2) => {
          const l1 = lum(c1);
          const l2 = lum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const resolveBg = (el) => {
          let cur = el;
          while (cur && cur.nodeType === 1) {
            const bg = parseRgba(getComputedStyle(cur).backgroundColor);
            if (bg && bg.a > 0.25) return bg;
            cur = cur.parentElement;
          }
          return document.documentElement.dataset.theme === 'daylight'
            ? { r: 243, g: 246, b: 249, a: 1 }
            : { r: 10, g: 11, b: 12, a: 1 };
        };
        const root = document.querySelector(${JSON.stringify(scopeSelector)}) || document.body;
        const issues = [];
        for (const el of root.querySelectorAll('h1,h2,h3,p,span,button,label,th,td,code')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const style = getComputedStyle(el);
          if (style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
          const directText = Array.from(el.childNodes)
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent.trim())
            .join('');
          if (!directText) continue;
          const fg = parseRgba(style.color);
          if (!fg || fg.a < 0.5) continue;
          const bg = resolveBg(el);
          const c = contrast(fg, bg);
          const minReq = el.tagName === 'BUTTON' ? 3.0 : 4.5;
          if (c < minReq) {
            issues.push({ tag: el.tagName, text: directText.slice(0, 36), c: Number(c.toFixed(2)), minReq });
          }
        }
        return { overflow, issues: issues.slice(0, 5) };
      })()`);
      assert.ok(report.overflow <= 1, `${label}: horizontal overflow ${report.overflow}px`);
      assert.deepEqual(report.issues, [], `${label}: contrast failure ${JSON.stringify(report.issues)}`);
    };

    await sendCdp('Runtime.enable');
    await sendCdp('Page.enable');

    // Seed usedSec = 305 in today's localStorage BEFORE page script runs so we prove Founding Beta
    // overrides the 5-minute Free Preview lockout!
    const todayKey = new Date().toISOString().slice(0, 10);
    await sendCdp('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        try {
          if (!localStorage.getItem('nootropic_fm_free_usage_v1')) {
            localStorage.setItem('nootropic_fm_free_usage_v1', JSON.stringify({ day: ${JSON.stringify(todayKey)}, usedSec: 305, lyriaSec: 95 }));
          }
          if (!localStorage.getItem('nootropic_fm_circadian_v1')) {
            localStorage.setItem('nootropic_fm_circadian_v1', 'daylight');
          }
        } catch {}
      })();`,
    });

    // 1. Mobile 375px Daylight landing with UTM & ?ref= attribution
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sendCdp('Page.navigate', {
      url: `http://127.0.0.1:${port}/?surface=studio&utm_source=discord&utm_campaign=beta_devs&ref=NFMALICE01`,
    });

    await waitUntil(`Boolean(document.querySelector('[data-testid="founding-beta-banner"]'))`, 8000, 'Founding Beta banner visible');
    await waitUntil(`Boolean(document.querySelector('[data-testid="start-deep-work-25m"]'))`, 6000, '1-click Deep Work button visible');
    await new Promise((r) => setTimeout(r, 250));
    assert.ok(
      funnelCalls.some(
        (c) => c.eventType === 'visit' && c.utmSource === 'discord' && c.utmCampaign === 'beta_devs' && c.refCode === 'NFMALICE01'
      ),
      'visit funnel event must preserve UTM & ?ref= attribution'
    );
    await assertAuditClean('Mobile 375px Daylight Founding Banner', '[data-testid="founding-beta-banner"]');

    // 2. Cardless Founding Price Reservation Modal (verify all 3 price tiers exist & reserve $4.99/mo)
    await evalJs(`document.querySelector('[data-testid="reserve-founding-price-btn"]')?.click()`);
    await waitUntil(`Boolean(document.querySelector('[aria-labelledby="founding-reserve-title"]'))`, 5000, 'Reservation modal opened');
    const hasAllThreeTiers = await evalJs(`Boolean(
      document.querySelector('[data-testid="tier-founder_4_99_mo"]') &&
      document.querySelector('[data-testid="tier-founder_7_99_mo"]') &&
      document.querySelector('[data-testid="tier-founder_39_yr"]')
    )`);
    assert.ok(hasAllThreeTiers, 'Reservation modal must expose all 3 founding price options');
    await setReactInputValue('[aria-labelledby="founding-reserve-title"] input[type="email"]', 'founder.beta.tester@example.com');
    await evalJs(`document.querySelector('[aria-labelledby="founding-reserve-title"] input[type="checkbox"]')?.click()`);
    await evalJs(`document.querySelector('[aria-labelledby="founding-reserve-title"] button[type="submit"]')?.click()`);
    await waitUntil(`/Founding Rate Reserved/i.test(document.body.innerText)`, 5000, 'Reservation saved state');
    assert.equal(reservationCalls.length, 1);
    assert.equal(reservationCalls[0].email, 'founder.beta.tester@example.com');
    assert.equal(reservationCalls[0].priceTier, 'founder_4_99_mo');
    assert.equal(reservationCalls[0].consentAccepted, true);
    await assertAuditClean('Mobile 375px Daylight Reservation Modal', '[aria-labelledby="founding-reserve-title"]');
    await sendCdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
    await waitUntil(`!document.querySelector('[aria-labelledby="founding-reserve-title"]')`, 4000, 'Reservation modal closed');

    // 3. 1-Click Start 25-min Deep Work Focus -> goes STRAIGHT to PlayerView without Reveal or 5m lockout!
    await evalJs(`document.querySelector('[data-testid="start-deep-work-25m"]')?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="tier1-calm-cockpit"]'))`, 6000, 'PlayerView launched in 1 click');
    const playerText = await evalJs(`document.body.innerText`);
    assert.ok(playerText.includes('Founding Beta'), 'Founding Beta unlocked badge must appear in PlayerView');
    assert.ok(!playerText.includes('Preview ended'), 'Must NOT lock out Founding Beta user when usedSec >= 300');
    assert.ok(
      funnelCalls.some((c) => c.eventType === 'session_start'),
      '1-click launch must log session_start in funnel telemetry'
    );

    // 4. End Session -> DebriefView -> See Local Session Summary -> Optional Post-Session Claim + Debrief Sync
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /End Session/i.test(b.textContent || ''))?.click()`);
    await waitUntil(`Boolean(Array.from(document.querySelectorAll('button')).find(b => /See Local Session Summary/i.test(b.textContent || '')))`, 5000, 'Debrief form rendered');
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /See Local Session Summary/i.test(b.textContent || ''))?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="post-session-claim-card"]'))`, 5000, 'Post-session claim card visible');
    await setReactInputValue('[data-testid="post-session-claim-card"] input[type="number"]', '29');
    await setReactInputValue('[data-testid="post-session-claim-card"] input[type="text"]', 'Software Engineer');
    await evalJs(`document.querySelector('[data-testid="post-session-claim-card"] input[type="checkbox"]')?.click()`);
    await evalJs(`document.querySelector('[data-testid="post-session-claim-card"] button[type="submit"]')?.click()`);

    await waitUntil(`Boolean(document.querySelector('[data-testid="post-session-claim-success"]') && document.querySelector('[data-testid="referral-panel"]'))`, 6000, 'Claim success & ReferralPanel rendered');
    assert.equal(claimCalls.length, 1);
    assert.ok(String(claimCalls[0].sourceSessionId || '').startsWith('eph_'), 'Must forward eph_ sourceSessionId for funnel dedup');
    assert.equal(debriefCalls.length, 1, 'Post-session claim must also sync debrief rating to claimed ses_ session');
    assert.equal(debriefCalls[0].sessionId, 'ses_e2e_claimed_01');
    const refText = await evalJs(`document.querySelector('[data-testid="referral-panel"]').innerText`);
    assert.ok(refText.includes('NFME2E0001'), 'Referral panel must show personal ?ref= code');
    assert.ok(/affiliate/i.test(refText) && /never profit-sharing/i.test(refText), 'Referral panel must include clear affiliate terms');
    await assertAuditClean('Mobile 375px Daylight ReferralPanel', '[data-testid="referral-panel"]');

    // 4b. Verify returning StudioHomeView 1-click prescribed launch (`start-prescribed-session`) persists via /api/protocol/start
    await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/?surface=studio` });
    await waitUntil(`(() => {
      document.querySelector('[data-testid="open-quick-studio"]')?.click();
      return Boolean(document.querySelector('[data-testid="start-prescribed-session"]'));
    })()`, 7000, 'Returning StudioHomeView loaded');
    await evalJs(`document.querySelector('[data-testid="start-prescribed-session"]')?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="tier1-calm-cockpit"]'))`, 6000, 'StudioHomeView 1-click launched PlayerView');

    // 5. Desktop 1280px Daylight + Night Read-Only Admin Funnel View (?view=admin)
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/?view=admin` });
    await waitUntil(`/Founding Beta Funnel/i.test(document.body.innerText)`, 6000, 'AdminFunnelView rendered');
    await setReactInputValue('input[type="password"]', 'test-admin-secret-ok');
    await evalJs(`Array.from(document.querySelectorAll('button[type="submit"]')).find(b => /Unlock Funnel/i.test(b.textContent || ''))?.click()`);
    await waitUntil(`/Daily External Funnel/i.test(document.body.innerText)`, 6000, 'Admin funnel summary loaded');
    await assertAuditClean('Desktop 1280px Daylight AdminFunnelView');

    await evalJs(`localStorage.setItem('nootropic_fm_circadian_v1', 'night')`);
    await sendCdp('Page.reload', { ignoreCache: false });
    await waitUntil(`document.documentElement.dataset.theme === 'night' && /Daily External Funnel/i.test(document.body.innerText)`, 6000, 'Admin funnel summary loaded in Night');
    await new Promise((r) => setTimeout(r, 250));
    await assertAuditClean('Desktop 1280px Night AdminFunnelView');

    // Toggle is_internal from Admin UI
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /Mark Internal/i.test(b.textContent || ''))?.click()`);
    await waitUntil(`/is_internal=1/i.test(document.body.innerText)`, 5000, 'Admin internal toggle feedback');
    assert.equal(internalToggleCalls.length, 1);
    assert.equal(internalToggleCalls[0].isInternal, true);

    assert.deepEqual(runtimeErrors, [], `Unexpected browser runtime errors: ${JSON.stringify(runtimeErrors)}`);
    ws.close();
  } finally {
    try {
      child.kill('SIGKILL');
    } catch {}
    await new Promise((r) => server.close(r));
    await new Promise((r) => setTimeout(r, 250));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
    } catch {}
  }
});
