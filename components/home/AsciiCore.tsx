'use client';

import { useEffect, useRef } from 'react';
import styles from './AsciiCore.module.css';

/**
 * A sphere wrapped in a tilted ring, rendered entirely as monospace characters on a 2D canvas
 * (no WebGL). Surface points are precomputed once; each frame they're rotated, z-buffered into
 * a character grid and shaded with a luminance ramp.
 *
 * - Cursor anywhere on the page steers the rotation; scrolling spins it a little faster.
 * - Pauses when off-screen or when the tab is hidden; draws one still frame for reduced motion.
 */

const RAMP = '.,-~:;=!*#$@';
const COLORS = ['#5c1414', '#a11818', '#dc2626', '#ff5a4f', '#f2f0eb'];
const LIGHT = normalize(-0.35, 0.5, 0.8);
const FONT_PX = 12;
const LINE_PX = 13;

function normalize(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
}

type Cloud = { p: Float32Array; n: Float32Array; count: number; ring: Uint8Array };

/** Precompute surface points + normals for the sphere and the ring (torus). */
function buildCloud(dense: boolean): Cloud {
  const pts: number[] = [];
  const nrm: number[] = [];
  const ring: number[] = [];

  const dTh = dense ? 0.04 : 0.055;
  const dPh = dense ? 0.026 : 0.036;
  for (let th = 0; th < Math.PI; th += dTh) {
    const s = Math.sin(th), c = Math.cos(th);
    for (let ph = 0; ph < Math.PI * 2; ph += dPh) {
      const x = s * Math.cos(ph), z = s * Math.sin(ph);
      pts.push(x, c, z);
      nrm.push(x, c, z);
      ring.push(0);
    }
  }

  // Thin torus, tilted around X
  const R = 1.72, r = 0.05, tilt = 0.45;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let u = 0; u < Math.PI * 2; u += dense ? 0.01 : 0.014) {
    for (let v = 0; v < Math.PI * 2; v += 0.7) {
      const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
      const rr = R + r * cv;
      const x = rr * cu, y = r * sv, z = rr * su;
      const nx = cv * cu, ny = sv, nz = cv * su;
      pts.push(x, y * ct - z * st, y * st + z * ct);
      nrm.push(nx, ny * ct - nz * st, ny * st + nz * ct);
      ring.push(1);
    }
  }

  return { p: new Float32Array(pts), n: new Float32Array(nrm), count: pts.length / 3, ring: new Uint8Array(ring) };
}

export default function AsciiCore() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const cloud = buildCloud(!coarse);

    // Use the same JetBrains Mono that next/font loaded for the rest of the HUD
    const family = getComputedStyle(document.body).getPropertyValue('--font-mono').trim() || 'monospace';
    const font = `500 ${FONT_PX}px ${family}`;

    let W = 0, H = 0, cw = 7, cols = 0, rows = 0;
    let zbuf = new Float32Array(0);
    let lum = new Float32Array(0);
    let isRing = new Uint8Array(0);

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      ctx.textBaseline = 'top';
      cw = ctx.measureText('M').width || 7;
      cols = Math.floor(W / cw);
      rows = Math.floor(H / LINE_PX);
      zbuf = new Float32Array(cols * rows);
      lum = new Float32Array(cols * rows);
      isRing = new Uint8Array(cols * rows);
      if (!running) draw(lastT);
    };

    // Pointer + scroll input (eased in the loop)
    let tx = 0, ty = 0, mx = 0, my = 0, scrollBoost = 0, lastScroll = window.scrollY;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scrollBoost = Math.min(scrollBoost + Math.abs(window.scrollY - lastScroll) * 0.004, 2.5);
      lastScroll = window.scrollY;
    };

    let angA = 0.35, angB = 0.6, ringSpin = 0, lastT = 0;

    const draw = (t: number) => {
      if (!cols || !rows) return;
      zbuf.fill(0);
      const A = angA + my * 0.6, B = angB + mx * 0.9;
      const cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
      const cS = Math.cos(ringSpin), sS = Math.sin(ringSpin);
      const scale = Math.min(W, H) * 0.22;
      const cx = W / 2, cy = H / 2;
      const { p, n, count, ring } = cloud;
      const [lx, ly, lz] = LIGHT;

      for (let i = 0; i < count; i++) {
        let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
        let nx = n[i * 3], ny = n[i * 3 + 1], nz = n[i * 3 + 2];
        if (ring[i]) {
          // ring spins around its own (tilted) axis independent of the core
          const x0 = x * cS - z * sS; z = x * sS + z * cS; x = x0;
          const n0 = nx * cS - nz * sS; nz = nx * sS + nz * cS; nx = n0;
        }
        // rotate around X (A) then Y (B)
        const y1 = y * cA - z * sA, z1 = y * sA + z * cA;
        const x2 = x * cB + z1 * sB, z2 = -x * sB + z1 * cB;
        const ny1 = ny * cA - nz * sA, nz1 = ny * sA + nz * cA;
        const nx2 = nx * cB + nz1 * sB, nz2 = -nx * sB + nz1 * cB;

        const ooz = 1 / (6 - z2);
        const k = 6 * ooz * scale;
        const col = Math.floor((cx + x2 * k) / cw);
        const row = Math.floor((cy - y1 * k) / LINE_PX);
        if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
        const idx = row * cols + col;
        if (ooz > zbuf[idx]) {
          zbuf[idx] = ooz;
          lum[idx] = nx2 * lx + ny1 * ly + nz2 * lz;
          isRing[idx] = ring[i];
        }
      }

      ctx.clearRect(0, 0, W, H);

      // A faint horizontal scan band drifting down — subtle HUD flavour
      const scanRow = reduced ? -10 : ((t * 6) % (rows + 20)) - 10;

      const buckets: number[][] = COLORS.map(() => []);
      for (let i = 0; i < zbuf.length; i++) {
        if (!zbuf[i]) continue;
        const row = (i / cols) | 0;
        const scan = Math.max(0, 1 - Math.abs(row - scanRow) / 3) * 0.35;
        const L = Math.min(1, 0.16 + 0.84 * Math.max(lum[i], 0) + scan + (isRing[i] ? 0.15 : 0));
        buckets[Math.min(4, Math.floor(L * 5))].push(i, Math.min(11, Math.floor(L * 12)));
      }
      for (let b = 0; b < buckets.length; b++) {
        const list = buckets[b];
        if (!list.length) continue;
        ctx.fillStyle = COLORS[b];
        for (let j = 0; j < list.length; j += 2) {
          const i = list[j];
          ctx.fillText(RAMP[list[j + 1]], (i % cols) * cw, ((i / cols) | 0) * LINE_PX);
        }
      }
    };

    // Animation loop — only while visible on screen and tab visible
    let raf = 0, running = false, prev = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - (prev || now)) / 1000, 0.1);
      prev = now;
      const ease = 1 - Math.pow(0.94, dt * 60);
      mx += (tx - mx) * ease;
      my += (ty - my) * ease;
      scrollBoost *= Math.pow(0.9, dt * 60);
      angA += dt * (0.32 + scrollBoost * 0.6);
      angB += dt * (0.22 + scrollBoost * 0.4);
      ringSpin += dt * 0.5;
      lastT = now / 1000;
      draw(lastT);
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

    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    fit();
    // Re-measure once web fonts are ready (glyph width changes)
    document.fonts?.ready.then(fit).catch(() => {});

    let onScreen = false;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !document.hidden) start();
      else stop();
    });
    io.observe(wrap);

    const onVisibility = () => (document.hidden || !onScreen ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    if (reduced) draw(0);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.wrap} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
