import type { BgmTrackId } from '../rpg/database';

const BGM_URLS: Record<BgmTrackId, string> = {
  title: './assets/audio/bgm_title.mp3',
  prontera: './assets/audio/bgm_prontera.mp3',
  izlude: './assets/audio/bgm_izlude.mp3',
  geffen: './assets/audio/bgm_geffen.mp3',
  morocc: './assets/audio/bgm_morocc.mp3',
  payon: './assets/audio/bgm_payon.mp3',
  streamside: './assets/audio/bgm_streamside.mp3',
  forest: './assets/audio/bgm_forest.mp3',
  mjolnir: './assets/audio/bgm_mjolnir.mp3',
  desert: './assets/audio/bgm_desert.mp3',
  culvert: './assets/audio/bgm_culvert.mp3',
  battle: './assets/audio/bgm_battle.mp3',
  boss: './assets/audio/bgm_boss.mp3',
};

type SfxId =
  | 'ui_click'
  | 'equip'
  | 'coin'
  | 'wing'
  | 'reward'
  | 'levelup'
  | 'defeat'
  | 'start'
  | 'arrow'
  | 'hit_arrow'
  | 'slash'
  | 'attack_sword'
  | 'attack_dagger'
  | 'hit_dagger'
  | 'bash'
  | 'bowling_bash'
  | 'sight'
  | 'magnum'
  | 'provoke'
  | 'endure'
  | 'hit_taken'
  | 'crit'
  | 'guard'
  | 'cast_start'
  | 'firebolt'
  | 'fireball'
  | 'coldbolt'
  | 'lightbolt'
  | 'soulstrike'
  | 'napalmbeat'
  | 'heal'
  | 'blessing'
  | 'incagi'
  | 'angelus'
  | 'holylight'
  | 'lexaeterna'
  | 'steal'
  | 'envenom'
  | 'ko'
  | 'map_unlock'
  | 'refine_success'
  | 'refine_fail';

const SFX_URLS: Record<SfxId, string> = {
  ui_click: './assets/audio/sfx/ui_click.wav',
  equip: './assets/audio/sfx/equip.wav',
  coin: './assets/audio/sfx/coin.wav',
  wing: './assets/audio/sfx/wing.wav',
  reward: './assets/audio/sfx/reward.wav',
  levelup: './assets/audio/sfx/levelup.wav',
  defeat: './assets/audio/sfx/defeat.wav',
  start: './assets/audio/sfx/start.wav',
  arrow: './assets/audio/sfx/arrow.wav',
  hit_arrow: './assets/audio/sfx/hit_arrow.wav',
  slash: './assets/audio/sfx/slash.wav',
  attack_sword: './assets/audio/sfx/attack_sword.wav',
  attack_dagger: './assets/audio/sfx/attack_dagger.wav',
  hit_dagger: './assets/audio/sfx/hit_dagger.wav',
  bash: './assets/audio/sfx/bash.wav',
  bowling_bash: './assets/audio/sfx/bowling_bash.wav',
  sight: './assets/audio/sfx/sight.wav',
  magnum: './assets/audio/sfx/magnum.wav',
  provoke: './assets/audio/sfx/provoke.wav',
  endure: './assets/audio/sfx/endure.wav',
  hit_taken: './assets/audio/sfx/hit_taken.wav',
  crit: './assets/audio/sfx/crit.wav',
  guard: './assets/audio/sfx/guard.wav',
  cast_start: './assets/audio/sfx/cast_start.wav',
  firebolt: './assets/audio/sfx/firebolt.wav',
  fireball: './assets/audio/sfx/fireball.wav',
  coldbolt: './assets/audio/sfx/coldbolt.wav',
  lightbolt: './assets/audio/sfx/lightbolt.wav',
  soulstrike: './assets/audio/sfx/soulstrike.wav',
  napalmbeat: './assets/audio/sfx/napalmbeat.wav',
  heal: './assets/audio/sfx/heal.wav',
  blessing: './assets/audio/sfx/blessing.wav',
  incagi: './assets/audio/sfx/incagi.wav',
  angelus: './assets/audio/sfx/angelus.wav',
  holylight: './assets/audio/sfx/holylight.wav',
  lexaeterna: './assets/audio/sfx/lexaeterna.wav',
  steal: './assets/audio/sfx/steal.wav',
  envenom: './assets/audio/sfx/envenom.wav',
  ko: './assets/audio/sfx/ko.wav',
  map_unlock: './assets/audio/sfx/map_unlock.wav',
  refine_success: './assets/audio/sfx/refine_success.wav',
  refine_fail: './assets/audio/sfx/refine_fail.wav',
};

const PRELOAD_PRIORITY_SFX: SfxId[] = [
  'ui_click',
  'equip',
  'coin',
  'wing',
  'slash',
  'attack_sword',
  'attack_dagger',
  'hit_dagger',
  'bash',
  'arrow',
  'hit_arrow',
  'hit_taken',
  'crit',
  'heal',
  'cast_start',
  'firebolt',
  'coldbolt',
  'lightbolt',
  'blessing',
  'incagi',
  'ko',
  'levelup',
];

const AUDIO_PREFS_KEY = 'midgard_ro_audio_prefs_v1';

interface AudioPrefs {
  bgmMuted: boolean;
  sfxMuted: boolean;
  bgmVolume: number;
  sfxVolume: number;
}

/**
 * Authentic Ragnarok Online Audio Engine:
 * - Official SoundTeMP looping BGM per town / field / dungeon
 * - Authentic original RO client WAV SFX decoded into Web Audio API buffers
 *   for crisp, polyphonic, zero-latency playback with volume & mute persistence.
 */
class ROAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmMuted = false;
  private sfxMuted = false;
  private bgmVolume = 0.28;
  private sfxVolume = 0.65;
  private lastPlayed: Record<string, number> = {};

  private sfxBuffers = new Map<SfxId, AudioBuffer>();
  private sfxLoading = new Map<SfxId, Promise<AudioBuffer | null>>();
  private preloadedCore = false;

  private currentBgmId: BgmTrackId | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private listeners = new Set<() => void>();
  private gestureBound = false;

  constructor() {
    this.loadPrefs();
    this.bindUnlockGesture();
  }

  private loadPrefs(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as Partial<AudioPrefs>;
      if (typeof p.bgmMuted === 'boolean') this.bgmMuted = p.bgmMuted;
      if (typeof p.sfxMuted === 'boolean') this.sfxMuted = p.sfxMuted;
      if (typeof p.bgmVolume === 'number') this.bgmVolume = Math.max(0, Math.min(1, p.bgmVolume));
      if (typeof p.sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, p.sfxVolume));
    } catch {
      // ignore storage errors
    }
  }

  private savePrefs(): void {
    if (typeof window === 'undefined') return;
    try {
      const prefs: AudioPrefs = {
        bgmMuted: this.bgmMuted,
        sfxMuted: this.sfxMuted,
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
      };
      localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private bindUnlockGesture(): void {
    if (typeof window === 'undefined' || this.gestureBound) return;
    this.gestureBound = true;
    const onGesture = () => {
      this.unlock();
      if (this.currentAudio && !this.bgmMuted && this.currentAudio.paused) {
        this.currentAudio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private loadSfxBuffer(id: SfxId): Promise<AudioBuffer | null> {
    const cached = this.sfxBuffers.get(id);
    if (cached) return Promise.resolve(cached);
    const pending = this.sfxLoading.get(id);
    if (pending) return pending;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const url = SFX_URLS[id];
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        this.sfxBuffers.set(id, decoded);
        this.sfxLoading.delete(id);
        return decoded;
      })
      .catch(() => {
        this.sfxLoading.delete(id);
        return null;
      });

    this.sfxLoading.set(id, promise);
    return promise;
  }

  private preloadCoreSfx(): void {
    if (this.preloadedCore || typeof window === 'undefined') return;
    this.preloadedCore = true;
    for (const id of PRELOAD_PRIORITY_SFX) {
      void this.loadSfxBuffer(id);
    }
  }

  public unlock(): void {
    this.ensureContext();
    this.preloadCoreSfx();
    if (this.currentAudio && !this.bgmMuted && this.currentAudio.paused) {
      this.currentAudio.play().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.bgmMuted = muted;
    this.sfxMuted = muted;
    this.applyBgmVolume();
    this.savePrefs();
    this.notify();
  }

  public isMuted(): boolean {
    return this.bgmMuted && this.sfxMuted;
  }

  public isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  public isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  public getBgmVolume(): number {
    return this.bgmVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public getSettings(): AudioPrefs {
    return {
      bgmMuted: this.bgmMuted,
      sfxMuted: this.sfxMuted,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
    };
  }

  public toggleBgmMuted(): void {
    this.bgmMuted = !this.bgmMuted;
    this.applyBgmVolume();
    this.savePrefs();
    this.notify();
  }

  public toggleSfxMuted(): void {
    this.sfxMuted = !this.sfxMuted;
    this.savePrefs();
    this.notify();
  }

  public setBgmVolume(vol: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.bgmVolume > 0 && this.bgmMuted) {
      this.bgmMuted = false;
    }
    this.applyBgmVolume();
    this.savePrefs();
    this.notify();
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxVolume > 0 && this.sfxMuted) {
      this.sfxMuted = false;
    }
    this.savePrefs();
    this.notify();
  }

  private applyBgmVolume(): void {
    if (!this.currentAudio) return;
    if (this.bgmMuted) {
      this.currentAudio.volume = 0;
      this.currentAudio.pause();
    } else {
      this.currentAudio.volume = this.bgmVolume;
      if (this.currentAudio.paused) {
        this.currentAudio.play().catch(() => {});
      }
    }
  }

  public playBgm(trackId: BgmTrackId): void {
    if (typeof window === 'undefined') return;
    if (this.currentBgmId === trackId && this.currentAudio) {
      if (!this.bgmMuted && this.currentAudio.paused) {
        this.currentAudio.volume = this.bgmVolume;
        this.currentAudio.play().catch(() => {});
      }
      return;
    }

    const url = BGM_URLS[trackId];
    if (!url) return;

    this.currentBgmId = trackId;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const prevAudio = this.currentAudio;
    const nextAudio = new Audio(url);
    nextAudio.loop = true;
    nextAudio.preload = 'auto';
    nextAudio.volume = this.bgmMuted ? 0 : Math.min(0.04, this.bgmVolume);
    this.currentAudio = nextAudio;

    if (!this.bgmMuted) {
      nextAudio.play().catch(() => {});
    }

    // Smooth crossfade over ~450ms
    const steps = 12;
    let step = 0;
    const prevStartVol = prevAudio ? prevAudio.volume : 0;
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const t = step / steps;
      if (prevAudio) {
        prevAudio.volume = Math.max(0, prevStartVol * (1 - t));
      }
      if (!this.bgmMuted && this.currentAudio === nextAudio) {
        nextAudio.volume = Math.min(this.bgmVolume, this.bgmVolume * t);
      }
      if (step >= steps) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        if (prevAudio) {
          prevAudio.pause();
          prevAudio.currentTime = 0;
        }
        if (this.currentAudio === nextAudio) {
          nextAudio.volume = this.bgmMuted ? 0 : this.bgmVolume;
        }
      }
    }, 36);
  }

  public stopBgm(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.currentBgmId = null;
  }

  private canPlay(key: string, minGapMs = 50): boolean {
    const now = performance.now();
    if (now - (this.lastPlayed[key] ?? 0) < minGapMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  /**
   * Plays an authentic original RO WAV SFX using cached Web Audio buffers
   * (with instant HTMLAudioElement fallback on cold first hit while decoding).
   */
  private playSample(
    id: SfxId,
    options?: {
      key?: string;
      minGapMs?: number;
      gain?: number;
      rate?: number;
      rateJitter?: number;
      delaySec?: number;
    }
  ): void {
    if (this.sfxMuted || typeof window === 'undefined') return;
    const key = options?.key ?? id;
    const minGapMs = options?.minGapMs ?? 45;
    if (minGapMs > 0 && !this.canPlay(key, minGapMs)) return;

    const gainScale = Math.max(0.05, Math.min(1.5, (options?.gain ?? 0.62) * this.sfxVolume));
    const baseRate = options?.rate ?? 1;
    const jitter = options?.rateJitter ? (Math.random() * 2 - 1) * options.rateJitter : 0;
    const playbackRate = Math.max(0.5, Math.min(2.0, baseRate + jitter));
    const delaySec = options?.delaySec ?? 0;

    const ctx = this.ensureContext();
    const cached = this.sfxBuffers.get(id);

    if (ctx && cached) {
      const src = ctx.createBufferSource();
      src.buffer = cached;
      src.playbackRate.value = playbackRate;

      const gainNode = ctx.createGain();
      gainNode.gain.value = gainScale;

      src.connect(gainNode);
      gainNode.connect(ctx.destination);
      src.start(ctx.currentTime + delaySec);
      return;
    }

    // Start decoding into Web Audio buffer for all future plays
    void this.loadSfxBuffer(id);

    // Play immediately via HTMLAudioElement so even the very first trigger is authentic RO audio
    const fireElement = () => {
      try {
        const el = new Audio(SFX_URLS[id]);
        el.volume = Math.min(1, gainScale);
        el.playbackRate = playbackRate;
        el.play().catch(() => {});
      } catch {
        // ignore autoplay restrictions before user gesture
      }
    };
    if (delaySec > 0) {
      window.setTimeout(fireElement, Math.round(delaySec * 1000));
    } else {
      fireElement();
    }
  }

  // ==================== AUTHENTIC RO UI SOUND EFFECTS ====================

  public playUiClick(): void {
    this.playSample('ui_click', { key: 'uiClick', minGapMs: 40, gain: 0.55, rate: 1.0 });
  }

  public playUiTab(): void {
    this.playSample('ui_click', { key: 'uiTab', minGapMs: 45, gain: 0.48, rate: 1.12 });
  }

  public playUiOpen(): void {
    this.playSample('ui_click', { key: 'uiOpen', minGapMs: 60, gain: 0.52, rate: 1.05 });
  }

  public playUiClose(): void {
    this.playSample('ui_click', { key: 'uiClose', minGapMs: 60, gain: 0.45, rate: 0.86 });
  }

  public playEquip(): void {
    this.playSample('equip', { key: 'equip', minGapMs: 70, gain: 0.65, rate: 1.0 });
  }

  public playCoin(): void {
    this.playSample('coin', { key: 'coin', minGapMs: 65, gain: 0.68, rate: 1.0 });
  }

  public playWing(): void {
    this.playSample('wing', { key: 'wing', minGapMs: 90, gain: 0.65, rate: 1.0 });
  }

  public playRewardClaim(): void {
    this.playSample('reward', { key: 'reward', minGapMs: 140, gain: 0.62, rate: 1.0 });
  }

  public playMapUnlock(): void {
    this.playSample('map_unlock', { key: 'mapUnlock', minGapMs: 160, gain: 0.65, rate: 1.0 });
  }

  public playRefineSuccess(): void {
    this.playSample('refine_success', { key: 'refineSuccess', minGapMs: 180, gain: 0.72, rate: 1.0 });
  }

  public playRefineFail(): void {
    this.playSample('refine_fail', { key: 'refineFail', minGapMs: 180, gain: 0.72, rate: 1.0 });
  }

  // ==================== AUTHENTIC RO COMBAT & SKILL SOUND EFFECTS ====================

  public playArrow(): void {
    this.playSample('arrow', { key: 'arrow', minGapMs: 55, gain: 0.58, rateJitter: 0.04 });
    this.playSample('hit_arrow', {
      key: 'hit_arrow',
      minGapMs: 55,
      gain: 0.42,
      rateJitter: 0.05,
      delaySec: 0.09,
    });
  }

  public playDoubleStrafe(): void {
    if (!this.canPlay('doubleStrafe', 90)) return;
    this.playSample('arrow', { minGapMs: 0, gain: 0.64, rate: 1.06 });
    this.playSample('arrow', { minGapMs: 0, gain: 0.64, rate: 1.14, delaySec: 0.075 });
    this.playSample('hit_arrow', { minGapMs: 0, gain: 0.5, rate: 1.0, delaySec: 0.11 });
    this.playSample('hit_arrow', { minGapMs: 0, gain: 0.5, rate: 1.08, delaySec: 0.18 });
  }

  public playSlash(heavy = false): void {
    if (heavy) {
      this.playSample('bash', { key: 'heavySlash', minGapMs: 60, gain: 0.65, rateJitter: 0.04 });
    } else {
      this.playSample('attack_dagger', {
        key: 'slashSwing',
        minGapMs: 55,
        gain: 0.44,
        rate: 1.04,
        rateJitter: 0.05,
      });
      this.playSample('hit_dagger', {
        key: 'slashHit',
        minGapMs: 55,
        gain: 0.56,
        rate: 1.02,
        rateJitter: 0.05,
        delaySec: 0.03,
      });
    }
  }

  public playSwordSlash(): void {
    this.playSample('attack_sword', {
      key: 'swordSwing',
      minGapMs: 55,
      gain: 0.58,
      rate: 1.06,
      rateJitter: 0.05,
    });
    this.playSample('hit_dagger', {
      key: 'swordHit',
      minGapMs: 55,
      gain: 0.52,
      rate: 0.96,
      rateJitter: 0.04,
      delaySec: 0.04,
    });
  }

  public playBash(): void {
    this.playSample('bash', { key: 'bash', minGapMs: 60, gain: 0.72, rate: 1.0, rateJitter: 0.03 });
  }

  public playBowlingBash(): void {
    this.playSample('bowling_bash', { key: 'bowlingBash', minGapMs: 90, gain: 0.76, rate: 1.0, rateJitter: 0.03 });
  }

  public playSight(): void {
    this.playSample('sight', { key: 'sight', minGapMs: 120, gain: 0.64, rate: 1.0 });
  }

  public playDoubleAttackHit(hitIndex: 1 | 2): void {
    // Authentic RO Double Attack: two rapid, distinct dagger strikes (zero minGap suppression!)
    if (hitIndex === 1) {
      this.playSample('attack_dagger', { minGapMs: 0, gain: 0.42, rate: 1.04 });
      this.playSample('hit_dagger', { minGapMs: 0, gain: 0.58, rate: 1.0, delaySec: 0.015 });
    } else {
      this.playSample('attack_dagger', { minGapMs: 0, gain: 0.44, rate: 1.15 });
      this.playSample('hit_dagger', { minGapMs: 0, gain: 0.62, rate: 1.13, delaySec: 0.015 });
    }
  }

  public playMagnumBreak(): void {
    this.playSample('magnum', { key: 'magnum', minGapMs: 120, gain: 0.72 });
  }

  public playProvoke(): void {
    this.playSample('provoke', { key: 'provoke', minGapMs: 110, gain: 0.65 });
  }

  public playEndure(): void {
    this.playSample('endure', { key: 'endure', minGapMs: 120, gain: 0.65 });
  }

  public playHitTaken(): void {
    this.playSample('hit_taken', { key: 'hitTaken', minGapMs: 80, gain: 0.54, rateJitter: 0.05 });
  }

  public playCastStart(): void {
    this.playSample('cast_start', { key: 'castStart', minGapMs: 160, gain: 0.5 });
  }

  public playFireBolt(): void {
    this.playSample('firebolt', { key: 'fire', minGapMs: 90, gain: 0.66, rateJitter: 0.04 });
  }

  public playFireBall(): void {
    this.playSample('fireball', { key: 'fireball', minGapMs: 110, gain: 0.72 });
  }

  public playSoulStrike(): void {
    this.playSample('soulstrike', { key: 'soulstrike', minGapMs: 100, gain: 0.66 });
  }

  public playNapalmBeat(): void {
    this.playSample('napalmbeat', { key: 'napalmbeat', minGapMs: 100, gain: 0.66 });
  }

  public playCrit(): void {
    this.playSample('crit', { key: 'crit', minGapMs: 55, gain: 0.68, rateJitter: 0.04 });
  }

  public playGuard(): void {
    this.playSample('guard', { key: 'guard', minGapMs: 85, gain: 0.62, rateJitter: 0.04 });
  }

  public playHeal(): void {
    this.playSample('heal', { key: 'heal', minGapMs: 110, gain: 0.65 });
  }

  public playBlessing(): void {
    this.playSample('blessing', { key: 'blessing', minGapMs: 130, gain: 0.64 });
  }

  public playIncAgi(): void {
    this.playSample('incagi', { key: 'incagi', minGapMs: 130, gain: 0.64 });
  }

  public playAngelus(): void {
    this.playSample('angelus', { key: 'angelus', minGapMs: 150, gain: 0.6 });
  }

  public playHolyLight(): void {
    this.playSample('holylight', { key: 'holylight', minGapMs: 110, gain: 0.66 });
  }

  public playBuff(): void {
    this.playSample('incagi', { key: 'buff', minGapMs: 130, gain: 0.58 });
  }

  public playIce(): void {
    this.playSample('coldbolt', { key: 'ice', minGapMs: 100, gain: 0.66, rateJitter: 0.04 });
  }

  public playThunder(): void {
    this.playSample('lightbolt', { key: 'thunder', minGapMs: 95, gain: 0.68, rateJitter: 0.04 });
  }

  public playLexAeterna(): void {
    this.playSample('lexaeterna', { key: 'lex', minGapMs: 180, gain: 0.68 });
  }

  public playSteal(): void {
    this.playSample('steal', { key: 'steal', minGapMs: 100, gain: 0.66 });
  }

  public playEnvenom(): void {
    this.playSample('envenom', { key: 'envenom', minGapMs: 100, gain: 0.62 });
  }

  public playMammonite(): void {
    if (!this.canPlay('mammonite', 90)) return;
    this.playSample('coin', { minGapMs: 0, gain: 0.7 });
    this.playSample('crit', { minGapMs: 0, gain: 0.66, delaySec: 0.05 });
  }

  public playKO(): void {
    this.playSample('ko', { key: 'ko', minGapMs: 70, gain: 0.55, rateJitter: 0.08 });
  }

  public playLevelUp(): void {
    this.playSample('levelup', { key: 'levelup', minGapMs: 250, gain: 0.68 });
  }

  public playDefeat(): void {
    // Intentionally silent: no SFX on battle defeat
  }

  public playStart(): void {
    this.playSample('start', { key: 'start', minGapMs: 200, gain: 0.58 });
  }

  public playVictory(): void {
    // Intentionally silent: levelup.wav is reserved exclusively for Base Level Up!
  }
}

export const roAudio = new ROAudioEngine();
