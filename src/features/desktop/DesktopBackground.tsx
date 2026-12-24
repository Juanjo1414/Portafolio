'use client';

/**
 * Fondo interactivo de topología de datos y nube para el escritorio (`DesktopBackground`).
 *
 * Aporta la identidad visual distintiva de JuanjoOS: una retícula arquitectónica
 * discreta combinada con un grafo suave de nodos en movimiento (evocando redes de
 * datos, infraestructura en la nube e IA). Respeta `prefers-reduced-motion` y
 * pausa el bucle automáticamente cuando la pestaña pasa a segundo plano (`visibilitychange`).
 */

import { type ReactNode, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useSettingsStore } from '@/stores/settings-store';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

const NODE_COUNT = 26;
const CONNECTION_DISTANCE = 175;
const TARGET_FRAME_MS = 1000 / 30;

/**
 * Renderiza el fondo atmosférico y el canvas de nodos optimizado.
 *
 * @returns Capas decorativas (`aria-hidden="true"`) detrás del escritorio.
 */
export function DesktopBackground(): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const systemReduced = useReducedMotion();
  const manualReduced = useSettingsStore((s) => s.reducedMotion);
  const theme = useSettingsStore((s) => s.theme);
  const shouldAnimate = !systemReduced && !manualReduced;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !shouldAnimate) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrame = 0;
    let lastTick = 0;
    let paused = document.hidden;

    const resize = (): void => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const nodes: NodePoint[] = Array.from({ length: NODE_COUNT }, (_, idx) => {
      // Distribución determinista suave inicial para evitar agrupamientos bruscos.
      const angle = (idx / NODE_COUNT) * Math.PI * 2;
      return {
        x: (idx * 137.5) % width || 40,
        y: (idx * 91.3) % height || 40,
        vx: Math.cos(angle) * 0.28,
        vy: Math.sin(angle) * 0.28,
        radius: idx % 4 === 0 ? 2.6 : 1.7,
      };
    });

    const isLight =
      theme === 'light' ||
      (theme === 'system' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: light)').matches);

    const nodeColor = isLight ? 'rgba(3, 105, 161, 0.32)' : 'rgba(56, 189, 248, 0.42)';
    const edgeRgb = isLight ? '3, 105, 161' : '56, 189, 248';

    const draw = (timestamp: number): void => {
      if (paused) return;
      animationFrame = requestAnimationFrame(draw);

      if (timestamp - lastTick < TARGET_FRAME_MS) {
        return;
      }
      lastTick = timestamp;

      ctx.clearRect(0, 0, width, height);

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CONNECTION_DISTANCE) {
            const alpha = (1 - dist / CONNECTION_DISTANCE) * (isLight ? 0.14 : 0.18);
            ctx.strokeStyle = `rgba(${edgeRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = nodeColor;
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const handleVisibility = (): void => {
      paused = document.hidden;
      if (!paused) {
        lastTick = 0;
        animationFrame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(animationFrame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);

    if (!paused) {
      animationFrame = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [shouldAnimate, theme]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="desktop-blueprint-grid absolute inset-0" />
      <div
        className="absolute inset-0 opacity-85"
        style={{
          background:
            'radial-gradient(circle at 16% 18%, var(--accent-soft), transparent 44%), radial-gradient(circle at 86% 78%, rgba(16, 185, 129, 0.10), transparent 46%)',
        }}
      />
      {shouldAnimate && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
