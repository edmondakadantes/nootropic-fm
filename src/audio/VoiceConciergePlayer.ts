/**
 * Studio Voice Concierge WebAudio Player
 *
 * Fetches & decodes the 2-part R2-cached Voice Concierge clips (`greetingUrl` + `bodyUrl`),
 * trims dead encoder silence for human-natural breath cadence, normalizes vocal loudness
 * so Layer-1 scientific waves never hit the master safety limiter, shapes vocals through a
 * clear, intimate close-mic studio EQ chain (85 Hz HPF + 195 Hz warmth + 2.9 kHz presence +
 * 6.8 kHz de-ess + subtle room reflection), and coordinates a 3.4s calm arrival cushion,
 * whisper-soft ducking (-20 dB), and a 6.0s swell on Layer-2 music.
 */

export const VOCAL_TARGET_RMS = 0.195; // -14.2 dBFS clear upfront close-mic speech
export const VOCAL_PEAK_CEILING = 0.56; // Worst-case sum: 0.56*(0.85+0.04) + 0.68*0.10 + 0.19 = 0.7564 < 0.8913
export const VOICE_DRY_GAIN = 0.85;
export const VOICE_EARLY_GAIN = 0.04;
export const MUSIC_VOICE_DUCK_GAIN = 0.10; // -20.0 dB soft velvet background bed while Alanya speaks
export const MUSIC_FADE_IN_AFTER_VOICE_SEC = 6.0; // Smooth 6.0s dB-linear swell after Alanya finishes
export const SESSION_INTRO_VOICE_DELAY_MS = 3400; // 3.4s calm arrival cushion after session start
export const VOCAL_LEAD_PAD_SEC = 0.045; // 45 ms guaranteed breath cushion before first syllable
export const VOCAL_FADE_IN_SEC = 0.012; // 12 ms anti-click ramp completed 33 ms before first consonant

export function trimAndNormalizeVocalBuffer(ctx: AudioContext, raw: AudioBuffer): AudioBuffer {
  const channels = raw.numberOfChannels;
  const totalLen = raw.length;
  const sr = raw.sampleRate;
  if (totalLen < Math.floor(sr * 0.08) || channels < 1) return raw;

  const silenceThreshold = 0.003;
  let firstActive = totalLen;
  let lastActive = 0;

  for (let ch = 0; ch < channels; ch++) {
    const data = raw.getChannelData(ch);
    for (let i = 0; i < totalLen; i++) {
      if (Math.abs(data[i]) > silenceThreshold) {
        if (i < firstActive) firstActive = i;
        break;
      }
    }
    for (let i = totalLen - 1; i >= 0; i--) {
      if (Math.abs(data[i]) > silenceThreshold) {
        if (i > lastActive) lastActive = i;
        break;
      }
    }
  }

  if (firstActive >= lastActive) return raw;

  const leadPadSamples = Math.floor(sr * VOCAL_LEAD_PAD_SEC);
  const tailPadSamples = Math.floor(sr * 0.035);
  const availLead = Math.min(firstActive, leadPadSamples);
  const missingLead = leadPadSamples - availLead;
  const startIdx = firstActive - availLead;
  const endIdx = Math.min(totalLen, lastActive + tailPadSamples);
  const copyLen = Math.max(1, endIdx - startIdx);
  const availTail = endIdx - lastActive;
  const missingTail = Math.max(0, tailPadSamples - availTail);
  const outLen = missingLead + copyLen + missingTail;

  let sumSq = 0;
  let count = 0;
  let maxAbs = 0;
  for (let ch = 0; ch < channels; ch++) {
    const data = raw.getChannelData(ch);
    for (let i = startIdx; i < endIdx; i++) {
      const s = data[i];
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
      if (a > silenceThreshold) {
        sumSq += s * s;
        count++;
      }
    }
  }

  const activeRms = count > 0 ? Math.sqrt(sumSq / count) : 0.1;
  const desiredGain = activeRms > 0.001 ? VOCAL_TARGET_RMS / activeRms : 1.0;
  const peakSafeGain = maxAbs > 0.001 ? VOCAL_PEAK_CEILING / maxAbs : 1.0;
  const scale = Math.max(0.25, Math.min(2.6, desiredGain, peakSafeGain));

  const out = ctx.createBuffer(channels, outLen, sr);
  for (let ch = 0; ch < channels; ch++) {
    const src = raw.getChannelData(ch);
    const dst = out.getChannelData(ch);
    for (let i = 0; i < copyLen; i++) {
      const v = src[startIdx + i] * scale;
      dst[missingLead + i] =
        Math.abs(v) > VOCAL_PEAK_CEILING ? Math.tanh(v / VOCAL_PEAK_CEILING) * VOCAL_PEAK_CEILING : v;
    }
  }
  return out;
}

export class VoiceConciergePlayer {
  private ctx: AudioContext | null = null;
  private activeSources: AudioBufferSourceNode[] = [];
  private fadingSources = new Set<AudioBufferSourceNode>();
  private pendingStopTimers = new Set<number>();
  private inputNode: AudioNode | null = null;
  private voiceGain: GainNode | null = null;
  private endTimer: number | null = null;
  private startNotifyTimer: number | null = null;
  private playToken = 0;
  private onSpeakingChange?: (speaking: boolean, skipped?: boolean) => void;
  private bufferCache = new Map<string, AudioBuffer>();

  public attach(
    ctx: AudioContext,
    destination: AudioNode,
    reverbSend?: AudioNode | null,
    onSpeakingChange?: (speaking: boolean, skipped?: boolean) => void
  ): void {
    this.stop();
    this.ctx = ctx;
    this.onSpeakingChange = onSpeakingChange;

    // Clear intimate close-mic studio vocal chain
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = Math.min(ctx.sampleRate * 0.2, 85);
    hpf.Q.value = 0.707;

    const warmthShelf = ctx.createBiquadFilter();
    warmthShelf.type = 'lowshelf';
    warmthShelf.frequency.value = Math.min(ctx.sampleRate * 0.25, 195);
    warmthShelf.gain.value = 1.2;

    const presenceLift = ctx.createBiquadFilter();
    presenceLift.type = 'peaking';
    presenceLift.frequency.value = Math.min(ctx.sampleRate * 0.4, 2900);
    presenceLift.Q.value = 0.95;
    presenceLift.gain.value = 1.8;

    const deEss = ctx.createBiquadFilter();
    deEss.type = 'peaking';
    deEss.frequency.value = Math.min(ctx.sampleRate * 0.42, 6800);
    deEss.Q.value = 2.0;
    deEss.gain.value = -1.8;

    const airLp = ctx.createBiquadFilter();
    airLp.type = 'lowpass';
    airLp.frequency.value = Math.min(ctx.sampleRate * 0.44, 12500);
    airLp.Q.value = 0.707;

    const gain = ctx.createGain();
    gain.gain.value = VOICE_DRY_GAIN;

    // Subtle self-contained stereo studio room reflection (works across Studio Mix, Endless Stream & Live Synth)
    const earlyL = ctx.createDelay(0.1);
    const earlyR = ctx.createDelay(0.1);
    earlyL.delayTime.value = 0.029;
    earlyR.delayTime.value = 0.043;
    const earlyLp = ctx.createBiquadFilter();
    earlyLp.type = 'lowpass';
    earlyLp.frequency.value = Math.min(ctx.sampleRate * 0.44, 2600);
    const earlyGain = ctx.createGain();
    earlyGain.gain.value = VOICE_EARLY_GAIN;
    const merger = ctx.createChannelMerger(2);

    hpf.connect(warmthShelf);
    warmthShelf.connect(presenceLift);
    presenceLift.connect(deEss);
    deEss.connect(airLp);
    airLp.connect(gain);

    airLp.connect(earlyLp);
    earlyLp.connect(earlyL);
    earlyLp.connect(earlyR);
    earlyL.connect(merger, 0, 0);
    earlyR.connect(merger, 0, 1);
    merger.connect(earlyGain);
    earlyGain.connect(destination);
    gain.connect(destination);

    if (reverbSend) {
      const revSend = ctx.createGain();
      revSend.gain.value = 0.045;
      airLp.connect(revSend);
      revSend.connect(reverbSend);
    }

    this.voiceGain = gain;
    this.inputNode = hpf;
  }

  private async fetchAndDecode(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    const cached = this.bufferCache.get(url);
    if (cached) return cached;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const ab = await res.arrayBuffer();
      if (ab.byteLength < 512 || !this.ctx) return null;
      const decoded = await this.ctx.decodeAudioData(ab.slice(0));
      if (!this.ctx) return null;
      const conditioned = trimAndNormalizeVocalBuffer(this.ctx, decoded);
      if (this.bufferCache.size >= 8) {
        const oldestKey = this.bufferCache.keys().next().value;
        if (oldestKey !== undefined) {
          this.bufferCache.delete(oldestKey);
        }
      }
      this.bufferCache.set(url, conditioned);
      return conditioned;
    } catch {
      return null;
    }
  }

  public async playTwoPartCue(opts: {
    greetingUrl: string;
    bodyUrl: string;
    breathPauseMs?: number;
    initialDelayMs?: number;
    minSessionOffsetMs?: number;
    sessionStartCtxTime?: number;
    onDuckHold?: () => void;
    canPlay?: () => boolean;
  }): Promise<boolean> {
    if (
      !this.ctx ||
      String(this.ctx.state) !== 'running' ||
      !this.voiceGain ||
      (opts.canPlay && !opts.canPlay())
    ) {
      return false;
    }
    this.cancelActiveVoices(0.12);
    const token = ++this.playToken;

    const [greetBuf, bodyBuf] = await Promise.all([
      this.fetchAndDecode(opts.greetingUrl),
      this.fetchAndDecode(opts.bodyUrl),
    ]);

    if (
      token !== this.playToken ||
      !this.ctx ||
      String(this.ctx.state) !== 'running' ||
      !this.voiceGain ||
      !greetBuf ||
      !bodyBuf ||
      (opts.canPlay && !opts.canPlay())
    ) {
      return false;
    }

    const ctx = this.ctx;

    const minLeadSec = Math.max(0.18, (opts.initialDelayMs ?? 350) / 1000);
    const sessionTargetStart =
      opts.minSessionOffsetMs && opts.sessionStartCtxTime !== undefined
        ? opts.sessionStartCtxTime + opts.minSessionOffsetMs / 1000
        : 0;
    const startAt = Math.max(ctx.currentTime + minLeadSec, sessionTargetStart);
    const breathSec = Math.max(0.14, (opts.breathPauseMs ?? 720) / 1000);
    const bodyStartAt = startAt + greetBuf.duration + breathSec;
    const totalEndAt = bodyStartAt + bodyBuf.duration;

    opts.onDuckHold?.();

    this.voiceGain.gain.cancelScheduledValues(ctx.currentTime);
    this.voiceGain.gain.setValueAtTime(VOICE_DRY_GAIN, ctx.currentTime);

    const greetSrc = ctx.createBufferSource();
    greetSrc.buffer = greetBuf;
    const greetEnv = ctx.createGain();
    const greetFadeIn = Math.min(VOCAL_FADE_IN_SEC, greetBuf.duration * 0.2);
    const greetFadeOut = Math.min(0.025, greetBuf.duration * 0.2);
    greetEnv.gain.setValueAtTime(0.0001, startAt);
    greetEnv.gain.linearRampToValueAtTime(1.0, startAt + greetFadeIn);
    greetEnv.gain.setValueAtTime(1.0, Math.max(startAt + greetFadeIn, startAt + greetBuf.duration - greetFadeOut));
    greetEnv.gain.linearRampToValueAtTime(0.0001, startAt + greetBuf.duration);
    greetSrc.connect(greetEnv);
    greetEnv.connect(this.inputNode ?? this.voiceGain);

    const bodySrc = ctx.createBufferSource();
    bodySrc.buffer = bodyBuf;
    const bodyEnv = ctx.createGain();
    const bodyFadeIn = Math.min(VOCAL_FADE_IN_SEC, bodyBuf.duration * 0.15);
    const bodyFadeOut = Math.min(0.028, bodyBuf.duration * 0.15);
    bodyEnv.gain.setValueAtTime(0.0001, bodyStartAt);
    bodyEnv.gain.linearRampToValueAtTime(1.0, bodyStartAt + bodyFadeIn);
    bodyEnv.gain.setValueAtTime(1.0, Math.max(bodyStartAt + bodyFadeIn, totalEndAt - bodyFadeOut));
    bodyEnv.gain.linearRampToValueAtTime(0.0001, totalEndAt);
    bodySrc.connect(bodyEnv);
    bodyEnv.connect(this.inputNode ?? this.voiceGain);

    const finishCue = () => {
      if (this.startNotifyTimer !== null) {
        window.clearTimeout(this.startNotifyTimer);
        this.startNotifyTimer = null;
      }
      if (this.endTimer !== null) {
        window.clearTimeout(this.endTimer);
        this.endTimer = null;
      }
      if (token === this.playToken) {
        this.activeSources = [];
        this.onSpeakingChange?.(false, false);
      }
    };

    bodySrc.onended = finishCue;
    this.activeSources = [greetSrc, bodySrc];

    const notifyWaitMs = Math.max(0, Math.round((startAt - ctx.currentTime - 0.08) * 1000));
    if (notifyWaitMs <= 80) {
      if (String(ctx.state) === 'running' && (!opts.canPlay || opts.canPlay())) {
        this.onSpeakingChange?.(true, false);
      }
    } else {
      this.startNotifyTimer = window.setTimeout(() => {
        this.startNotifyTimer = null;
        if (token === this.playToken && String(ctx.state) === 'running' && (!opts.canPlay || opts.canPlay())) {
          this.onSpeakingChange?.(true, false);
        }
      }, notifyWaitMs);
    }

    greetSrc.start(startAt);
    bodySrc.start(bodyStartAt);

    // Generous fallback safety timer in case AudioContext closes before `onended`
    const safetyWaitMs = Math.max(2000, Math.round((totalEndAt - ctx.currentTime + 15.0) * 1000));
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer);
    }
    this.endTimer = window.setTimeout(finishCue, safetyWaitMs);

    return true;
  }

  public cancelActiveVoices(fadeSec = 0.18): void {
    this.playToken++;
    const hadPendingStart = this.startNotifyTimer !== null;
    if (this.startNotifyTimer !== null) {
      window.clearTimeout(this.startNotifyTimer);
      this.startNotifyTimer = null;
    }
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer);
      this.endTimer = null;
    }
    const prev = this.activeSources;
    this.activeSources = [];
    for (const s of prev) {
      s.onended = null;
    }
    if ((prev.length > 0 || hadPendingStart) && this.ctx && this.voiceGain) {
      const now = this.ctx.currentTime;
      try {
        this.voiceGain.gain.cancelScheduledValues(now);
        this.voiceGain.gain.setValueAtTime(this.voiceGain.gain.value, now);
        this.voiceGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      } catch {
        // ignore
      }
      for (const s of prev) {
        this.fadingSources.add(s);
      }
      const stopTimerId = window.setTimeout(() => {
        this.pendingStopTimers.delete(stopTimerId);
        for (const s of prev) {
          this.fadingSources.delete(s);
          try {
            s.stop();
            s.disconnect();
          } catch {
            // ignore
          }
        }
      }, Math.round((fadeSec + 0.05) * 1000));
      this.pendingStopTimers.add(stopTimerId);
      this.onSpeakingChange?.(false, true);
    }
  }

  public stop(): void {
    this.playToken++;
    this.cancelActiveVoices(0.05);
    for (const timerId of this.pendingStopTimers) {
      window.clearTimeout(timerId);
    }
    this.pendingStopTimers.clear();
    for (const s of this.fadingSources) {
      try {
        s.stop();
        s.disconnect();
      } catch {
        // ignore
      }
    }
    this.fadingSources.clear();
    this.bufferCache.clear();
    try {
      this.voiceGain?.disconnect();
    } catch {
      // ignore
    }
    this.voiceGain = null;
    this.ctx = null;
  }
}
