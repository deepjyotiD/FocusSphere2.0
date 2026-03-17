'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '@/store/useStore';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

export default function CursorEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -100, y: -100 });
  const prevMouseRef = useRef({ x: -100, y: -100 });
  const particlesRef = useRef<Particle[]>([]);
  const trailRef = useRef<{ x: number; y: number; alpha: number }[]>([]);
  const rafRef = useRef<number>(0);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const isHoveringInteractive = useRef(false);

  const timerPhase = useStore((s) => s.timerPhase);

  // Phase-based hue: focus=270 (purple), shortBreak=185 (cyan), longBreak=220 (blue)
  const getBaseHue = useCallback(() => {
    switch (timerPhase) {
      case 'focus': return 270;
      case 'shortBreak': return 185;
      case 'longBreak': return 220;
      default: return 270;
    }
  }, [timerPhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d')!;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    // Mouse tracking
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };

      // Check if hovering an interactive element
      const target = e.target as HTMLElement;
      const interactive = target.closest('button, a, input, [role="button"], .task-item, .env-btn, .ambient-btn, .sidebar-nav-btn');
      isHoveringInteractive.current = !!interactive;
    };

    const onMouseDown = () => {
      // Burst particles on click
      const baseHue = getBaseHue();
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const speed = 1.5 + Math.random() * 2.5;
        particlesRef.current.push({
          x: mouseRef.current.x,
          y: mouseRef.current.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 1,
          size: 2 + Math.random() * 3,
          hue: baseHue + (Math.random() - 0.5) * 40,
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const px = prevMouseRef.current.x;
      const py = prevMouseRef.current.y;
      const baseHue = getBaseHue();

      // Calculate speed
      const dx = mx - px;
      const dy = my - py;
      const speed = Math.sqrt(dx * dx + dy * dy);

      // ─── Trail points ──────────────────────────────────────────
      if (speed > 1) {
        trailRef.current.push({ x: mx, y: my, alpha: 1 });
      }
      // Fade and remove old trail points
      trailRef.current = trailRef.current
        .map(p => ({ ...p, alpha: p.alpha - 0.03 }))
        .filter(p => p.alpha > 0);

      // Draw trail
      if (trailRef.current.length > 1) {
        for (let i = 1; i < trailRef.current.length; i++) {
          const p0 = trailRef.current[i - 1];
          const p1 = trailRef.current[i];
          const alpha = p1.alpha * 0.4;
          const lineWidth = p1.alpha * 2;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `hsla(${baseHue}, 80%, 65%, ${alpha})`;
          ctx.lineWidth = lineWidth;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // ─── Spawn movement particles ─────────────────────────────
      if (speed > 3) {
        const count = Math.min(Math.floor(speed / 8), 3);
        for (let i = 0; i < count; i++) {
          particlesRef.current.push({
            x: mx + (Math.random() - 0.5) * 8,
            y: my + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 1.5 - dx * 0.05,
            vy: (Math.random() - 0.5) * 1.5 - dy * 0.05,
            life: 1,
            maxLife: 1,
            size: 1.5 + Math.random() * 2,
            hue: baseHue + (Math.random() - 0.5) * 30,
          });
        }
      }

      // ─── Update & draw particles ──────────────────────────────
      particlesRef.current = particlesRef.current.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.vy += 0.02; // slight gravity
        p.life -= 0.02;

        if (p.life <= 0) return false;

        const alpha = p.life * 0.8;
        const size = p.size * p.life;

        // Glow
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 3);
        gradient.addColorStop(0, `hsla(${p.hue}, 85%, 70%, ${alpha * 0.6})`);
        gradient.addColorStop(0.5, `hsla(${p.hue}, 80%, 60%, ${alpha * 0.2})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 80%, 60%, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 90%, 85%, ${alpha})`;
        ctx.fill();

        return true;
      });

      // ─── Cursor dot & ring ────────────────────────────────────
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mx - 4}px, ${my - 4}px)`;
      }
      if (ringRef.current) {
        // Smooth follow for ring
        const rx = parseFloat(ringRef.current.dataset.x || String(mx));
        const ry = parseFloat(ringRef.current.dataset.y || String(my));
        const nx = rx + (mx - rx) * 0.15;
        const ny = ry + (my - ry) * 0.15;
        ringRef.current.dataset.x = String(nx);
        ringRef.current.dataset.y = String(ny);

        const ringSize = isHoveringInteractive.current ? 44 : 28;
        const ringOpacity = isHoveringInteractive.current ? 0.6 : 0.35;
        ringRef.current.style.transform = `translate(${nx - ringSize / 2}px, ${ny - ringSize / 2}px)`;
        ringRef.current.style.width = `${ringSize}px`;
        ringRef.current.style.height = `${ringSize}px`;
        ringRef.current.style.opacity = String(ringOpacity);
      }

      prevMouseRef.current = { x: mx, y: my };
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [getBaseHue]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="cursor-canvas"
      />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
