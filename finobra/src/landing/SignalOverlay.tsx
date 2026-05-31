import { useRef, useEffect } from 'react';

// ═══════════════════════════════════════════════════════════
//  SIGNAL OVERLAY — fixed canvas that runs PERSISTENTLY
//  Represents WiFi sensing + edge → cloud data sync
//  Visible on all sections below the Hero
// ═══════════════════════════════════════════════════════════

interface Particle {
  // Quadratic bezier control points
  x0: number; y0: number;
  cpx: number; cpy: number;
  x1: number; y1: number;
  t: number;
  speed: number;
  size: number;
  colorIdx: number;  // index into palette
  isOrange: boolean;
}

// Bezier point evaluator
function bez(t: number, p0: number, cp: number, p1: number): number {
  const s = 1 - t;
  return s * s * p0 + 2 * s * t * cp + t * t * p1;
}

// Color palette: mostly green (edge sync), occasional orange (alerts)
const GREEN  = 'rgba(0, 255, 102,';
const ORANGE = 'rgba(255, 107, 0,';
const BLUE   = 'rgba(42, 100, 180,';

function spawnParticle(W: number, H: number): Particle {
  // Particles travel left→right or right→left (data flows both ways)
  const leftStart = Math.random() > 0.5;
  const yStart    = H * (0.05 + Math.random() * 0.9);
  const yEnd      = yStart + (Math.random() - 0.5) * H * 0.35;
  const cpx       = W * (0.2 + Math.random() * 0.6);
  const cpy       = (yStart + yEnd) / 2 + (Math.random() - 0.5) * 260;
  const isOrange  = Math.random() < 0.12;
  const isBlue    = !isOrange && Math.random() < 0.1;

  return {
    x0: leftStart ? -8 : W + 8,
    y0: yStart,
    cpx,
    cpy,
    x1: leftStart ? W + 8 : -8,
    y1: yEnd,
    t: Math.random(),                      // stagger initial positions
    speed: 0.0018 + Math.random() * 0.003,
    size: 1.2 + Math.random() * 2.2,
    colorIdx: isOrange ? 1 : isBlue ? 2 : 0,
    isOrange,
  };
}

export default function SignalOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let W = window.innerWidth;
    let H = window.innerHeight;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width  = W;
      canvas.height = H;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Spawn initial particles with staggered progress
    const PARTICLE_COUNT = 55;
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => spawnParticle(W, H));

    // Node hubs — fixed-position glow points representing edge devices
    // Positioned roughly at section midpoints (updated on resize)
    const HUBS = [
      { xr: 0.08, yr: 0.25 }, { xr: 0.92, yr: 0.32 },
      { xr: 0.15, yr: 0.58 }, { xr: 0.85, yr: 0.65 },
      { xr: 0.50, yr: 0.18 }, { xr: 0.50, yr: 0.80 },
    ];

    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      // ── Hub glow dots (PERSISTENT, always visible) ──────
      HUBS.forEach((hub, i) => {
        const hx = hub.xr * W;
        const hy = hub.yr * H;
        // Pulse: 0.4→1.0 sinusoidal, stagger per hub
        const pulse = 0.5 + 0.5 * Math.sin(frame * 0.018 + i * 1.1);
        const r = 3 + pulse * 3;

        // Outer glow
        const grad = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 5);
        grad.addColorStop(0, `rgba(0,255,102,${0.15 * pulse})`);
        grad.addColorStop(1, 'rgba(0,255,102,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hx, hy, r * 5, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.globalAlpha = 0.55 + 0.45 * pulse;
        ctx.fillStyle = '#00FF66';
        ctx.beginPath();
        ctx.arc(hx, hy, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // ── Moving data packets ────────────────────────────
      particles.forEach((p, idx) => {
        p.t += p.speed;

        if (p.t >= 1) {
          // Respawn with fresh bezier path
          Object.assign(particles[idx], spawnParticle(W, H));
          particles[idx].t = 0;
          return;
        }

        const x = bez(p.t, p.x0, p.cpx, p.x1);
        const y = bez(p.t, p.y0, p.cpy, p.y1);

        // Fade in/out at path endpoints
        const fade = p.t < 0.08 ? p.t / 0.08 : p.t > 0.88 ? (1 - p.t) / 0.12 : 1;

        const colorBase = p.colorIdx === 1 ? ORANGE : p.colorIdx === 2 ? BLUE : GREEN;

        // Glow halo
        ctx.globalAlpha = fade * 0.12;
        ctx.fillStyle = colorBase + '1)';
        ctx.beginPath();
        ctx.arc(x, y, p.size * 3, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.globalAlpha = fade * 0.45;
        ctx.fillStyle = colorBase + '1)';
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 3,
        // Only show below hero — fade in via CSS (the hero covers this with its own canvas)
        // The canvas always draws but at low opacity, hero canvas sits on top
      }}
    />
  );
}
