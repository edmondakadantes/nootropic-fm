/**
 * nootropic.fm — Sanctuary Zen Mode, 60fps Cymatic Resonance Visualizer,
 * 3-Stage Mind-Shift Flight Deck, Live Mind Steering, Circadian Quick Rituals & Flight Log E2E Suite
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function findEdgeExecutable() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

test('Headless Edge E2E: Circadian Quick Rituals, Cymatic 60fps + reduced-motion, Zen 375/1440, Live Steering & Flight Log', async (t) => {
  const edgePath = findEdgeExecutable();
  if (!edgePath) {
    t.skip('Edge/Chrome binary not found');
    return;
  }

  const distDir = path.join(ROOT, 'dist', 'client');
  assert.ok(fs.existsSync(path.join(distDir, 'index.html')), 'dist/client/index.html missing (run build first)');

  const mimeMap = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json',
  };

  let profilePostCalls = 0;
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl.startsWith('/api/')) {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
        if (cleanUrl === '/api/config') {
          res.end(JSON.stringify({
            config: {
              regionRequiresOptIn: false,
              countryCode: 'US',
              customLiveGenAvailable: false,
              lyriaRealtimeAvailable: false,
              workersAiCompilerAvailable: false,
              stripeBillingAvailable: false,
              musicProvider: 'cache_only',
              dailyCapMax: 0,
              dailyCapRemaining: 0,
              popularCustomVibes: [],
            },
          }));
          return;
        }
        if (cleanUrl === '/api/identity/me') {
          res.end(JSON.stringify({ authenticated: false, profile: null, pendingDebrief: null }));
          return;
        }
        if (cleanUrl === '/api/audio/catalog') {
          res.end(JSON.stringify({ tracksByGenre: {} }));
          return;
        }
        if (cleanUrl === '/api/voice-concierge/voices') {
          res.end(JSON.stringify({ available: false, voices: [] }));
          return;
        }
        if (cleanUrl === '/api/profile' && req.method === 'POST') {
          profilePostCalls++;
          res.end(JSON.stringify({ ok: false }));
          return;
        }
        if (cleanUrl === '/api/protocol/start') {
          const parsed = body ? JSON.parse(body) : {};
          const isCalm = parsed.targetState === 'calm_reset' || parsed.targetState === 'sleep_winddown';
          res.end(JSON.stringify({
            recommendation: {
              sessionId: parsed.ephemeralMode ? 'eph_zen_01' : 'ses_zen_01',
              cohortKey: '25-34|home_relax|calm_reset',
              cohortLabel: 'Ages 25-34 · Relax · Calm',
              arm: {
                id: isCalm ? 'alpha-parasympathetic-10hz' : 'deep-stochastic-flow',
                name: isCalm ? 'Alpha Reset 10 Hz' : 'Deep Stochastic Flow 15 Hz',
                tagline: isCalm ? '10 Hz Alpha + 0.10 Hz HRV' : '15 Hz 3-Band LR4 AM',
                description: 'Test arm',
                targetStates: [parsed.targetState || 'calm_reset'],
                drivingSafe: false,
                priorAlpha: 3,
                priorBeta: 1,
                studyIds: ['woods-2024-am-attention'],
                baseParams: {
                  modulationHz: isCalm ? 10 : 15,
                  modulationDepth: isCalm ? 0.24 : 0.36,
                  crossoverHz: 190,
                  upperCrossoverHz: 4500,
                  bpm: isCalm ? 66 : 90,
                  pulseIntensity: isCalm ? 0.14 : 0.3,
                  noiseColor: isCalm ? 'soft_rain' : 'pink',
                  noiseLevel: 0.12,
                  harmonicMode: 'suspended_open',
                  rootNoteHz: 130.81,
                  filterCutoffHz: 1400,
                  speakerSafeEQ: false,
                  antiMonotonyCycleMin: 0,
                  binauralOffsetHz: 0,
                },
              },
              params: {
                modulationHz: isCalm ? 10 : 15,
                modulationDepth: isCalm ? 0.24 : 0.36,
                crossoverHz: 190,
                upperCrossoverHz: 4500,
                stereoAmSpread: true,
                bpm: isCalm ? 66 : 90,
                pulseIntensity: isCalm ? 0.14 : 0.3,
                noiseColor: isCalm ? 'soft_rain' : 'pink',
                noiseLevel: 0.12,
                harmonicMode: 'suspended_open',
                rootNoteHz: 130.81,
                filterCutoffHz: 1400,
                speakerSafeEQ: false,
                antiMonotonyCycleMin: 0,
                binauralOffsetHz: 0,
                genre: parsed.requestedGenre || 'nature_rain',
                genreSelectionMode: 'user_chosen',
                energyTier: isCalm ? 'calm' : 'focus',
              },
              isExploration: false,
              isControlTrial: false,
              ephemeralMode: Boolean(parsed.ephemeralMode),
              safetyMode: false,
              safetyWarnings: [],
              audioSource: 'generative_live',
              fallbackCoreGenre: 'nature_rain',
              executableSpec: {
                id: 'woods-2024-am-attention',
                shortLabel: 'Woods 2024',
                studyRef: {
                  title: 'Rapid modulation in music supports attention',
                  authors: 'Woods, K. J. P.',
                  year: '2024',
                  journal: 'Communications Biology',
                  url: 'https://doi.org/10.1038/s42003-024-07026-3',
                  doi: '10.1038/s42003-024-07026-3',
                  source: 'core',
                },
                abstractExcerpt: 'Rapid AM supports attention.',
                compilerMode: 'verified_ground_truth',
                compliancePct: 100,
                evidenceMap: [],
                entrainment: isCalm
                  ? {
                      type: 'amplitude_modulation',
                      frequencyHz: 10,
                      startFrequencyHz: 12,
                      modulationBandHz: [190, 3800],
                      modulationDepth: 0.24,
                      waveform: 'raised_cosine',
                      phaseOffsetDeg: 24,
                      hrvBreathHz: 0.1,
                    }
                  : {
                      type: 'amplitude_modulation',
                      frequencyHz: 16,
                      startFrequencyHz: 10,
                      modulationBandHz: [190, 4500],
                      modulationDepth: 0.36,
                      waveform: 'sine',
                      phaseOffsetDeg: 24,
                      isoBridge: {
                        stabilizeHz: 10,
                        stabilizeDurationSec: 180,
                        rampDurationSec: 60,
                        stabilizeEffectScale: 0.58,
                      },
                    },
                music: {
                  defaultCarrierMode: 'studio_library',
                  bpm: isCalm ? 66 : 90,
                  tonalMode: 'suspended',
                  tuningA4Hz: 440,
                  rootMidi: 48,
                  percussion: 'none',
                  density: 0.4,
                  brightness: 0.5,
                  spectralLowPassHz: 2200,
                  instrumentPalette: 'warm_pads',
                  vibeTags: [],
                  lyriaWeightedPrompts: [],
                },
                noise: { color: isCalm ? 'soft_rain' : 'pink', snrDb: -20 },
                protocol: {
                  recommendedDurationMin: parsed.durationMin || 15,
                  targetState: parsed.targetState || 'calm_reset',
                  requiresHeadphones: true,
                  drivingSafe: false,
                  safetyNotes: [],
                },
              },
              personalizationSummary: ['Headphones'],
              formulaIngredients: [{ role: 'Layer 1', compound: 'AM', dose: '10 Hz', evidenceTag: 'Woods 2024' }],
              rationale: 'Calibrated session.',
              studies: [{
                id: 'woods-2024-am-attention',
                authors: 'Woods, K. J. P.',
                year: 2024,
                journal: 'Communications Biology',
                title: 'Rapid modulation in music supports attention',
                mechanism: 'AM',
                soundEffect: '10 Hz envelope',
                summary: 'Supports calm attention.',
                caveat: 'Wellness only.',
                doiOrUrl: 'https://doi.org/10.1038/s42003-024-07026-3',
                applicableTargets: ['calm_reset'],
              }],
              confidencePct: 88,
              cohortTrials: 24,
              profileTrials: 0,
              plannedDurationMin: parsed.durationMin || 15,
              currentState: parsed.currentState || 'anxious',
              microStateId: parsed.microStateId || 'anxious_racing',
              microStateLabel: parsed.microStateLabel || 'Anxious / Racing Mind',
              arousalPct: parsed.arousalPct ?? 82,
              clarityPct: parsed.clarityPct ?? 28,
              targetState: parsed.targetState || 'calm_reset',
              baselineScore: parsed.baselineScore || 1,
              environment: parsed.environment || 'home_relax',
              device: 'headphones',
            },
          }));
          return;
        }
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
    res.writeHead(200, { 'Content-Type': mimeMap[ext] || 'application/octet-stream', Connection: 'close' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nfm-zen-suite-'));

  let resolvePort;
  const cdpPortPromise = new Promise((res) => { resolvePort = res; });
  const child = spawn(edgePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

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
        if (list.some((x) => x.type === 'page')) { targets = list; break; }
      }
    }
    const pageTarget = targets.find((x) => x.type === 'page') ?? targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((r, rej) => {
      ws.addEventListener('open', r, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });

    let msgId = 0;
    const sendCdp = (method, params = {}) => new Promise((res, rej) => {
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
      const out = await sendCdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (out.exceptionDetails) throw new Error(out.exceptionDetails.text || 'Eval error');
      return out.result?.value;
    };
    const waitUntil = async (expr, timeoutMs = 8000) => {
      const end = Date.now() + timeoutMs;
      while (Date.now() < end) {
        if (await evalJs(expr)) return true;
        await new Promise((r) => setTimeout(r, 120));
      }
      throw new Error(`Timeout waiting for: ${expr}`);
    };

    await sendCdp('Runtime.enable');
    await sendCdp('Page.enable');
    await sendCdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/` });

    await waitUntil(`Boolean(document.querySelector('[data-testid="circadian-quick-rituals"]'))`);

    // 1. Existing Beat 1 selectors remain intact + Alanya does not appear before Play
    assert.equal(await evalJs(`Boolean(document.querySelector('[data-testid="open-quick-studio"]') && document.querySelector('input[type="number"]'))`), true);
    assert.equal(await evalJs(`/Alanya/.test(document.body.innerText)`), false);

    // 2. 1-Tap Circadian Ritual launch skips fake age-30 /api/profile persistence & previews 3-Stage Flight Plan
    await evalJs(`document.querySelector('[data-testid="circadian-ritual-calm_nerve_reset"]').click()`);
    await waitUntil(`Boolean(Array.from(document.querySelectorAll('button')).find(b => /^skip/i.test((b.textContent||'').trim())) || document.querySelector('[data-testid="mind-shift-flight-deck"]'))`);
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /^skip/i.test((b.textContent||'').trim()))?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="mind-shift-flight-deck"]'))`);
    assert.equal(profilePostCalls, 0, '1-tap Circadian Ritual must not fabricate an age-30 profile write');

    // 3. PlayerView: 60fps Cymatic animation + prefers-reduced-motion stop + Cymatic <-> Spectrum switcher
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /apply layers/i.test(b.textContent||''))?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="toggle-zen-mode"]'))`);
    await waitUntil(`(() => {
      if (document.querySelector('button[aria-label="Pause"]')) return true;
      const startBtn = Array.from(document.querySelectorAll('button')).find(b => /Start Audio|Resume Audio/i.test(b.textContent || ''));
      if (startBtn) startBtn.click();
      return false;
    })()`, 8000);
    await new Promise((r) => setTimeout(r, 250));

    const sampleCymaticHash = () => evalJs(`(() => {
      const c = document.querySelector('canvas[aria-label*="Cymatic"]');
      const ctx = c.getContext('2d');
      const data = ctx.getImageData(Math.floor(c.width * 0.3), Math.floor(c.height * 0.25), Math.floor(c.width * 0.4), Math.floor(c.height * 0.5)).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 17) sum = (sum + data[i] * ((i % 7) + 1)) % 1000000007;
      return sum;
    })()`);

    const h1 = await sampleCymaticHash();
    await new Promise((r) => setTimeout(r, 320));
    const h2 = await sampleCymaticHash();
    assert.notEqual(h1, h2, 'Cymatic mandala must animate live while playing');

    await sendCdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await new Promise((r) => setTimeout(r, 350));
    const r1 = await sampleCymaticHash();
    await new Promise((r) => setTimeout(r, 320));
    const r2 = await sampleCymaticHash();
    assert.equal(r1, r2, 'Cymatic mandala must stop motion under prefers-reduced-motion: reduce');
    await sendCdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

    await evalJs(`document.querySelector('[data-testid="viz-mode-spectrum"]').click()`);
    await new Promise((r) => setTimeout(r, 200));
    assert.equal(await evalJs(`Boolean(document.querySelector('canvas[aria-label*="36-band"]'))`), true);
    await sendCdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await new Promise((r) => setTimeout(r, 350));
    const sampleSpectrumHash = () => evalJs(`(() => {
      const c = document.querySelector('canvas[aria-label*="36-band"]');
      const ctx = c.getContext('2d');
      const startY = Math.floor(c.height * 0.25);
      const data = ctx.getImageData(0, startY, c.width, c.height - startY).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 19) sum = (sum + data[i] * ((i % 7) + 1)) % 1000000007;
      return sum;
    })()`);
    const s1 = await sampleSpectrumHash();
    await new Promise((r) => setTimeout(r, 280));
    const s2 = await sampleSpectrumHash();
    assert.equal(s1, s2, 'Studio Spectrum must also freeze under prefers-reduced-motion: reduce');
    await sendCdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await evalJs(`document.querySelector('[data-testid="viz-mode-cymatic"]').click()`);

    // 4. Live Mind Steering paddles update telemetry immediately even while paused
    await evalJs(`document.querySelector('button[aria-label="Pause"]').click()`);
    await new Promise((r) => setTimeout(r, 120));
    await evalJs(`document.querySelector('[data-testid="steer-deeper"]').click()`);
    await new Promise((r) => setTimeout(r, 100));
    const maxEff = await evalJs(`document.body.innerText.match(/NEURAL EFFECT\\s+([0-9]+%)/i)?.[1]`);
    await evalJs(`document.querySelector('[data-testid="steer-soften"]').click()`);
    await new Promise((r) => setTimeout(r, 100));
    const minEff = await evalJs(`document.body.innerText.match(/NEURAL EFFECT\\s+([0-9]+%)/i)?.[1]`);
    assert.notEqual(maxEff, minEff, 'Live Mind Steering must update Neural Effect telemetry immediately');
    await evalJs(`document.querySelector('[data-testid="steer-rain-cocoon"]').click()`);
    assert.equal(await evalJs(`document.querySelector('[data-testid="steer-rain-cocoon"]').getAttribute('aria-pressed')`), 'true');

    // 5. Sanctuary Zen Mode fits above the fold on 375x812 and closes via Esc and Exit Zen
    await sendCdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: false });
    await evalJs(`document.querySelector('[data-testid="toggle-zen-mode"]').click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="sanctuary-zen-overlay"]'))`);
    const playBottom = await evalJs(`Math.round(document.querySelector('[data-testid="sanctuary-zen-overlay"] button[aria-label="Play"], [data-testid="sanctuary-zen-overlay"] button[aria-label="Pause"]').getBoundingClientRect().bottom)`);
    assert.ok(playBottom <= 812, `Zen Play/Pause must be visible above fold on 375x812 (bottom=${playBottom})`);
    const zenPillOverflow = await evalJs(`(() => {
      const overlay = document.querySelector('[data-testid="sanctuary-zen-overlay"]');
      const spans = Array.from(overlay.querySelectorAll('[data-testid="mind-shift-flight-deck"] [data-stage-state] [class~="sm:hidden"]'));
      return spans.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent);
    })()`);
    assert.deepEqual(zenPillOverflow, [], 'Zen Flight Deck compact mobile stage pills must not truncate on 375px');
    const zenPhaseMargin = await evalJs(`(() => {
      const overlay = document.querySelector('[data-testid="sanctuary-zen-overlay"]');
      const lbl = overlay.querySelector('[data-testid="zen-phase-label"]');
      const card = lbl?.closest('.rounded-2xl');
      if (!lbl || !card) return -1;
      return Math.round(card.getBoundingClientRect().right - lbl.getBoundingClientRect().right);
    })()`);
    assert.ok(zenPhaseMargin >= 12, `Zen phase label must have breathing room on 375px (margin=${zenPhaseMargin}px)`);
    const hrvSyncMatch = await evalJs(`(() => {
      const overlay = document.querySelector('[data-testid="sanctuary-zen-overlay"]');
      const canvasPhase = overlay.querySelector('canvas')?.getAttribute('data-breath-phase');
      const labelTxt = (overlay.querySelector('[data-testid="zen-phase-label"]')?.textContent || '').toLowerCase();
      return Boolean(canvasPhase && (canvasPhase === 'inhale' || canvasPhase === 'exhale') && labelTxt.includes(canvasPhase));
    })()`);
    assert.equal(hrvSyncMatch, true, 'Cymatic canvas breath phase must match Zen transport HRV phase');
    await sendCdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
    await waitUntil(`!document.querySelector('[data-testid="sanctuary-zen-overlay"]')`);

    // 6. DebriefView Mind-Shift Flight Log (non-redundant Hz + Start -> Target Locked)
    await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /End (Session|& Rate)/.test(b.textContent||''))?.click()`);
    await waitUntil(`Boolean(document.querySelector('[data-testid="mind-shift-flight-log"]'))`);
    const logTxt = await evalJs(`document.querySelector('[data-testid="mind-shift-flight-log"]').innerText`);
    assert.match(logTxt, /Anxious \/ Racing Mind/);
    assert.match(logTxt, /Calm & Stress Reset/);
    assert.ok(!/10 Hz\s*·\s*10 Hz/i.test(logTxt), 'Must not duplicate Hz suffix');

    // 7. Focus Iso-Bridge (10 Hz stabilizer) must NOT falsely activate 5s breath guide and must fit 375px Zen cleanly
    await cdpResetAndCheckFocus();
    async function cdpResetAndCheckFocus() {
      await sendCdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: false });
      await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/` });
      await waitUntil(`Boolean(document.querySelector('[data-testid="circadian-ritual-afternoon_fog_lift"]'))`);
      await evalJs(`document.querySelector('[data-testid="circadian-ritual-afternoon_fog_lift"]').click()`);
      await waitUntil(`Boolean(Array.from(document.querySelectorAll('button')).find(b => /^skip/i.test((b.textContent||'').trim())) || document.querySelector('[data-testid="mind-shift-flight-deck"]'))`);
      await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /^skip/i.test((b.textContent||'').trim()))?.click()`);
      await waitUntil(`Boolean(document.querySelector('[data-testid="mind-shift-flight-deck"]'))`);
      await evalJs(`Array.from(document.querySelectorAll('button')).find(b => /apply layers/i.test(b.textContent||''))?.click()`);
      await waitUntil(`Boolean(document.querySelector('[data-testid="toggle-zen-mode"]'))`);
      await evalJs(`document.querySelector('[data-testid="toggle-zen-mode"]').click()`);
      await waitUntil(`Boolean(document.querySelector('[data-testid="sanctuary-zen-overlay"]'))`);
      const focusBreathPhase = await evalJs(`document.querySelector('[data-testid="sanctuary-zen-overlay"] canvas')?.getAttribute('data-breath-phase')`);
      assert.equal(focusBreathPhase, 'none', 'Focus Iso-Bridge session (10 Hz stabilizer) must not render calming breath guide');
      const isoPlayBottom = await evalJs(`Math.round(document.querySelector('[data-testid="sanctuary-zen-overlay"] button[aria-label="Play"], [data-testid="sanctuary-zen-overlay"] button[aria-label="Pause"]').getBoundingClientRect().bottom)`);
      assert.ok(isoPlayBottom <= 812, `Iso-Bridge Zen Play/Pause must fit above fold on 375x812 (bottom=${isoPlayBottom})`);
    }

    ws.close();
  } finally {
    if (child.pid) {
      await new Promise((r) => {
        const tk = spawn('taskkill', ['/F', '/T', '/PID', String(child.pid)], { stdio: 'ignore' });
        tk.on('close', r);
        tk.on('error', r);
      });
    }
    await new Promise((r) => setTimeout(r, 150));
    server.closeAllConnections?.();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  }
});
