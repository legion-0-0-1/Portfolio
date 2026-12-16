'use client';

import { useEffect, useRef } from 'react';
import { POINTS, STRIDE, shapePoints, type ShapeName } from '@/lib/asciiShapes';
import styles from './AsciiMorph.module.css';

/**
 * A picture made of characters that keeps melting into the next one, for the home cards.
 * Same technique as the hero (see AsciiCore): points are turned, lit and printed as text.
 *
 * - Hovering or focusing the card around it lights it up; the cursor tilts it.
 * - Pauses when off-screen or when the tab is hidden; draws one still picture for reduced motion.
 */

const RAMP = '.,-~:;=!*#$@';
const LIGHT = [-0.34, 0.49, 0.8];
const HOLD = 2400; // ms each picture stays
const MOVE = 1300; // ms to turn into the next one
const FRAME = 36; // ms between frames: text doesn't need 60 a second
const STAGGER = 620; // ms between neighbouring cards, so they never all change at once

/** Dark, middle and light characters, each as [resting colour, colour when the card is active] */
const COLORS = [
  [[158, 28, 28], [225, 42, 42]],
  [[220, 38, 38], [255, 90, 79]],
  [[240, 65, 58], [242, 240, 235]],
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Props = { shapes: ShapeName[]; index: number };

export default function AsciiMorph({ shapes, index }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const card = canvas.closest('a');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const family = getComputedStyle(document.body).getPropertyValue('--font-mono').trim() || 'monospace';

    let clouds: Float32Array[] = [];
    let W = 0, H = 0, cols = 0, rows = 0;
    let lum = new Float32Array(0);
    let depth = new Float32Array(0);

    let clock = reduced ? 0 : index * STAGGER;
    let hover = false, focus = false, glow = 0;
    let tx = 0, ty = 0, mx = 0, my = 0;

    const draw = () => {
      if (!cols || !clouds.length) return;
      const cycle = HOLD + MOVE;
      const step = Math.floor(clock / cycle);
      const from = clouds[step % clouds.length];
      const to = clouds[(step + 1) % clouds.length];
      const progress = Math.max(0, (clock % cycle) - HOLD) / MOVE;

      const yaw = Math.sin(clock / 1700) * 0.38 + mx * 0.55;
      const pitch = 0.12 + Math.sin(clock / 2300) * 0.08 + my * 0.35;
      const bob = Math.sin(clock / 1300) * 2;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

      lum.fill(0);
      depth.fill(-1e9);
      for (let i = 0; i < POINTS; i++) {
        const j = i * STRIDE;
        let x = from[j], y = from[j + 1], z = from[j + 2];
        let nx = from[j + 3], ny = from[j + 4], nz = from[j + 5];
        let shade = from[j + 6];

        if (progress > 0) {
          // Each point leaves at a slightly different moment and swirls on the way
          const r = (i * 0.618034) % 1;
          const e = easeInOut(Math.min(1, Math.max(0, progress * 1.35 - r * 0.35)));
          const swirl = Math.sin(e * Math.PI);
          x += (to[j] - x) * e;
          y += (to[j + 1] - y) * e;
          z += (to[j + 2] - z) * e;
          nx += (to[j + 3] - nx) * e;
          ny += (to[j + 4] - ny) * e;
          nz += (to[j + 5] - nz) * e;
          shade += (to[j + 6] - shade) * e;
          const ca = Math.cos(swirl * 0.9), sa = Math.sin(swirl * 0.9);
          const size = 1 - 0.22 * swirl + (r - 0.5) * 0.5 * swirl;
          const x0 = x;
          x = (x * ca - z * sa) * size;
          z = (x0 * sa + z * ca) * size + (r - 0.5) * 60 * swirl;
          y *= size;
        }

        const nz1 = nz * cy - nx * sy;
        const nz2 = ny * sp + nz1 * cp;
        if (nz2 < -0.04) continue; // facing away: skipping these keeps holes empty
        const nx1 = nx * cy + nz * sy;
        const ny1 = ny * cp - nz1 * sp;
        const z1 = z * cy - x * sy;
        const z2 = y * sp + z1 * cp;
        const scale = 520 / (520 - z2);
        const col = Math.floor((((x * cy + z * sy) * scale + 160) / 320) * cols);
        const row = Math.floor(((100 - (y * cp - z1 * sp + bob) * scale * 0.98) / 200) * rows);
        if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
        const cell = row * cols + col;
        if (z2 <= depth[cell]) continue;
        depth[cell] = z2;
        lum[cell] = shade * (0.3 + 1.02 * Math.max(0, nx1 * LIGHT[0] + ny1 * LIGHT[1] + nz2 * LIGHT[2]));
      }

      ctx.clearRect(0, 0, W, H);
      const cw = W / cols, ch = H / rows;
      const colors = COLORS.map(([rest, active]) => `rgb(${rest.map((c, i) => Math.round(c + (active[i] - c) * glow))})`);
      for (let cell = 0; cell < lum.length; cell++) {
        if (lum[cell] <= 0.03) continue;
        const col = cell % cols, row = (cell / cols) | 0;
        const shimmer = 0.96 + 0.06 * Math.sin(col * 0.22 + row * 0.3 - clock / 520);
        const v = Math.min(1, lum[cell] * shimmer * (1 + 0.3 * glow));
        ctx.fillStyle = colors[v > 0.82 ? 2 : v > 0.5 ? 1 : 0];
        ctx.fillText(RAMP[Math.min(11, Math.floor(v * 12))], (col + 0.5) * cw, (row + 0.5) * ch);
      }
    };

    const fit = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      // Fewer, larger characters on narrow cards
      cols = Math.min(56, Math.max(44, Math.round(W / 4.6)));
      rows = Math.round(cols * 0.39);
      lum = new Float32Array(cols * rows);
      depth = new Float32Array(cols * rows);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `500 ${(H / rows) * 1.02}px ${family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      draw();
    };

    // Animation loop — only while visible on screen and tab visible
    let raf = 0, running = false, prev = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - prev < FRAME) return;
      const dt = Math.min(now - (prev || now), 100);
      prev = now;
      clock += dt;
      const ease = 1 - Math.pow(0.99, dt / 2);
      glow += ((hover || focus ? 1 : 0) - glow) * ease;
      mx += (tx - mx) * ease;
      my += (ty - my) * ease;
      draw();
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      prev = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    let onScreen = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (!onScreen || document.hidden) return stop();
        if (!clouds.length) {
          clouds = shapes.map(shapePoints); // built the first time the card comes near the screen
          draw();
        }
        start();
      },
      { rootMargin: '100px' }
    );
    io.observe(canvas);
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    document.fonts?.ready.then(() => draw()).catch(() => {});
    const onVisibility = () => (document.hidden || !onScreen ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    // With reduced motion there is no loop, so light the picture up at once instead of fading
    const react = () => {
      if (!reduced) return;
      glow = hover || focus ? 1 : 0;
      draw();
    };
    const onEnter = () => { hover = true; react(); };
    const onLeave = () => { hover = false; tx = ty = 0; react(); };
    const onFocus = () => { focus = card?.matches(':focus-visible') ?? false; react(); };
    const onBlur = () => { focus = false; react(); };
    const onMove = (e: PointerEvent) => {
      if (!card || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    card?.addEventListener('pointerenter', onEnter);
    card?.addEventListener('pointerleave', onLeave);
    card?.addEventListener('pointermove', onMove);
    card?.addEventListener('focus', onFocus);
    card?.addEventListener('blur', onBlur);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      card?.removeEventListener('pointerenter', onEnter);
      card?.removeEventListener('pointerleave', onLeave);
      card?.removeEventListener('pointermove', onMove);
      card?.removeEventListener('focus', onFocus);
      card?.removeEventListener('blur', onBlur);
    };
  }, [shapes, index]);

  // Decoration only: the card's text already says where it goes
  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
