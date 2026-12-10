'use client';

import { createContext, useContext, useState, useRef, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { AmbientEngine } from '@/lib/ambient';

type SoundContextType = {
  enabled: boolean;
  showPrompt: boolean;
  toggle: () => void;
  enableSound: () => void;
  disableSound: () => void;
  tick: () => void;
  click: () => void;
  whoosh: (up: boolean) => void;
  chime: () => void;
  type: () => void;
};

const SoundContext = createContext<SoundContextType | null>(null);

const STORAGE_KEY = 'sound-enabled';

function readPref(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writePref(value: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    /* storage unavailable (private mode etc.) — preference just won't persist */
  }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  // Refs mirror state so the audio callbacks can stay stable (no re-subscribing consumers)
  // and so long-running timers never read a stale `enabled` value.
  const enabledRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientRef = useRef<AmbientEngine | null>(null);
  const lastTickRef = useRef(0);

  useEffect(() => {
    const saved = readPref();
    if (saved === 'true') {
      enabledRef.current = true;
      setEnabled(true);
    } else if (saved === null) {
      setShowPrompt(true);
    }
  }, []);

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    return audioCtxRef.current;
  }, []);

  /** Returns a running AudioContext if sound is on, otherwise null. */
  const readyCtx = useCallback(() => {
    if (!enabledRef.current) return null;
    const ctx = getCtx();
    return ctx.state === 'running' ? ctx : null;
  }, [getCtx]);

  // --- GENERATIVE AMBIENT SOUNDTRACK (see lib/ambient.ts) ---
  const startAmbient = useCallback((ctx: AudioContext) => {
    if (!ambientRef.current) ambientRef.current = new AmbientEngine(ctx);
    ambientRef.current.start(3);
  }, []);

  const stopAmbient = useCallback(() => {
    ambientRef.current?.stop(1, true);
  }, []);

  const chime = useCallback(() => {
    const ctx = readyCtx();
    if (!ctx) return;
    [880, 1320, 1760].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const startTime = ctx.currentTime + i * 0.05;
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });
  }, [readyCtx]);

  const enableSound = useCallback(async () => {
    enabledRef.current = true;
    setEnabled(true);
    setShowPrompt(false);
    writePref(true);
    const ctx = getCtx();
    try {
      if (ctx.state === 'suspended') await ctx.resume();
    } catch {
      /* resume can reject without a user gesture; the first-interaction handler retries */
    }
    if (ctx.state === 'running' && enabledRef.current) {
      startAmbient(ctx);
      setTimeout(chime, 100);
    }
  }, [getCtx, startAmbient, chime]);

  const disableSound = useCallback(() => {
    enabledRef.current = false;
    setEnabled(false);
    setShowPrompt(false);
    writePref(false);
    stopAmbient();
  }, [stopAmbient]);

  const toggle = useCallback(() => {
    if (enabledRef.current) disableSound();
    else enableSound();
  }, [enableSound, disableSound]);

  const tick = useCallback(() => {
    const now = Date.now();
    if (now - lastTickRef.current < 60) return;
    const ctx = readyCtx();
    if (!ctx) return;
    lastTickRef.current = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1600 + Math.random() * 500, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  }, [readyCtx]);

  const click = useCallback(() => {
    const ctx = readyCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  }, [readyCtx]);

  const whoosh = useCallback((up: boolean) => {
    const ctx = readyCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    filter.frequency.setValueAtTime(up ? 200 : 2200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(up ? 2400 : 180, ctx.currentTime + 0.45);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }, [readyCtx]);

  const type = useCallback(() => {
    const ctx = readyCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2600 + Math.random() * 1400, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.014);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.014);
  }, [readyCtx]);

  // Browsers only allow audio after a user gesture: when sound was enabled on a previous
  // visit, start the ambient bed on the first click/keypress.
  useEffect(() => {
    if (!enabled) return;
    const handleFirstInteraction = () => {
      const ctx = getCtx();
      const start = () => {
        if (enabledRef.current) startAmbient(ctx);
      };
      if (ctx.state === 'suspended') ctx.resume().then(start).catch(() => {});
      else start();
      remove();
    };
    const remove = () => {
      document.removeEventListener('pointerdown', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
    document.addEventListener('pointerdown', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);
    return remove;
  }, [enabled, getCtx, startAmbient]);

  // Pause everything when the site isn't on screen (tab switched, window minimised, phone locked)
  // and pick back up when it returns.
  useEffect(() => {
    let suspendTimer: ReturnType<typeof setTimeout> | null = null;
    const onVisibility = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (document.hidden) {
        ambientRef.current?.stop(0.4, false);
        suspendTimer = setTimeout(() => ctx.state === 'running' && ctx.suspend().catch(() => {}), 500);
      } else {
        if (suspendTimer) clearTimeout(suspendTimer);
        if (!enabledRef.current) return;
        ctx
          .resume()
          .then(() => enabledRef.current && !document.hidden && ambientRef.current?.start(1.5))
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onVisibility);
    return () => {
      if (suspendTimer) clearTimeout(suspendTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onVisibility);
      ambientRef.current?.stop(0, true);
    };
  }, []);

  const value = useMemo(
    () => ({ enabled, showPrompt, toggle, enableSound, disableSound, tick, click, whoosh, chime, type }),
    [enabled, showPrompt, toggle, enableSound, disableSound, tick, click, whoosh, chime, type]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used within SoundProvider');
  return context;
}
