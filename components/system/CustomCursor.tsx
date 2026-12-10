'use client';

import { useEffect, useRef } from 'react';
import { useSound } from './SoundProvider';

export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { tick, click } = useSound();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !hasFinePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    // Size the backing store for the device pixel ratio so the cursor stays crisp on hi-DPI screens
    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    // Only hide the native cursor once the custom one is actually running
    document.documentElement.classList.add('has-custom-cursor');

    let mouse = { x: width / 2, y: height / 2 };
    let prevMouse = { x: mouse.x, y: mouse.y };
    let current = { x: mouse.x, y: mouse.y };
    
    let hasMoved = false;
    let lastHoveredEl: Element | null = null;
    
    let textBlend = 0; 
    let globalAngle = 0;

    const nodes = Array.from({ length: 4 }, (_, i) => ({
      x: mouse.x, y: mouse.y, vx: 0, vy: 0, angle: (i / 4) * Math.PI * 2,
    }));

    const getCorners = (rect: DOMRect) => {
      const p = 12; 
      return [
        { x: rect.left - p, y: rect.top - p },
        { x: rect.right + p, y: rect.top - p },
        { x: rect.right + p, y: rect.bottom + p },
        { x: rect.left - p, y: rect.bottom + p },
      ];
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        current.x = mouse.x;
        current.y = mouse.y;
        prevMouse.x = mouse.x;
        prevMouse.y = mouse.y;
        canvas.style.opacity = '1';
      }
    };

    const onMouseLeave = () => {
      lastHoveredEl = null;
      textBlend = 0; // Force reset if they leave the window
      canvas.style.opacity = '0';
    };
    const onMouseEnter = () => {
      if (hasMoved) canvas.style.opacity = '1';
    };

    const onMouseDown = () => click();

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);
    window.addEventListener('mousedown', onMouseDown);

    let animationFrameId: number;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      if (!hasMoved) return;

      const dx = mouse.x - prevMouse.x;
      const dy = mouse.y - prevMouse.y;
      const speed = Math.hypot(dx, dy);
      const moveAngle = Math.atan2(dy, dx);

      current.x += (mouse.x - current.x) * 0.6;
      current.y += (mouse.y - current.y) * 0.6;

      // 1. HOVER DETECTION
      let isHovering = false;
      let isText = false;
      let currentTargetRect: DOMRect | null = null;
      let hoveredElement: Element | null = null;

      const el = document.elementFromPoint(mouse.x, mouse.y) as HTMLElement;
      
      if (el) {
        const interactive = el.closest('a, button, summary, label, select, [role="button"], [cmdk-item], input, textarea');
        
        if (interactive) {
          if (interactive.tagName === 'TEXTAREA' || (interactive.tagName === 'INPUT' && !['checkbox', 'radio', 'submit', 'button'].includes((interactive as HTMLInputElement).type))) {
            isText = true;
            hoveredElement = interactive;
          } else {
            const rect = interactive.getBoundingClientRect();
            if (rect.width > 15 && rect.height > 15) {
              isHovering = true;
              currentTargetRect = rect;
              hoveredElement = interactive;
            }
          }
        }
      }

      if (hoveredElement !== lastHoveredEl) {
        if (hoveredElement) tick();
        lastHoveredEl = hoveredElement;
      }

      textBlend += ((isText ? 1 : 0) - textBlend) * 0.15;
      
      // THE FIX: Snap to exactly 0 if it's close, preventing the stuck dot
      if (textBlend < 0.01) textBlend = 0;

      globalAngle += 0.05;

      ctx.clearRect(0, 0, width, height);

      // 2. DRAW TEXT CARET
      if (textBlend > 0) {
        ctx.globalAlpha = textBlend;
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(current.x - 1, current.y - 12, 2, 24);
      }

      // 3. DRAW NODES
      if (textBlend < 1) {
        ctx.globalAlpha = 1 - textBlend;

        ctx.fillStyle = isHovering ? '#FFFFFF' : '#DC2626';
        ctx.beginPath();
        ctx.arc(current.x, current.y, (isHovering ? 3 : 4) * (1 - textBlend), 0, Math.PI * 2);
        ctx.fill();

        const corners = (isHovering && currentTargetRect) ? getCorners(currentTargetRect) : null;

        nodes.forEach((node, i) => {
          let tx, ty;

          if (corners) {
            tx = corners[i].x;
            ty = corners[i].y;
          } else {
            const baseAngle = node.angle + globalAngle;
            tx = current.x + Math.cos(baseAngle) * 28;
            ty = current.y + Math.sin(baseAngle) * 28;
          }

          // THE FIX: Only collapse the nodes if the caret is ACTUALLY visible
          if (textBlend > 0.01) {
             tx = current.x;
             ty = current.y;
          }

          if (speed > 25 && !isHovering && !isText) {
            node.vx += Math.cos(moveAngle + (Math.random() - 0.5)) * (speed * 0.15);
            node.vy += Math.sin(moveAngle + (Math.random() - 0.5)) * (speed * 0.15);
          }

          node.x += node.vx;
          node.y += node.vy;
          node.vx *= 0.85;
          node.vy *= 0.85;

          const lerpSpeed = isHovering ? 0.12 : 0.25;
          node.x += (tx - node.x) * lerpSpeed;
          node.y += (ty - node.y) * lerpSpeed;

          ctx.strokeStyle = isHovering ? 'rgba(255,255,255,0.3)' : 'rgba(220,38,38,0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(current.x, current.y);
          ctx.lineTo(node.x, node.y);
          ctx.stroke();

          ctx.fillStyle = isHovering ? '#FFFFFF' : '#DC2626';
          ctx.beginPath();
          ctx.arc(node.x, node.y, 3 * (1 - textBlend), 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.globalAlpha = 1;
      prevMouse.x = mouse.x;
      prevMouse.y = mouse.y;
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', sizeCanvas);
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('mousedown', onMouseDown);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [tick, click]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0, left: 0,
        width: '100vw', height: '100vh',
        pointerEvents: 'none',
        zIndex: 10000,
        opacity: 0, 
        transition: 'opacity 0.3s ease',
      }}
    />
  );
}