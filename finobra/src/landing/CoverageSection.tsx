import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════════════════
//  COVERAGE CANVAS — top-down site plan showing sensor mesh
//  Left half: ANTES (blind spots, red)
//  Right half: AHORA (full green coverage)
// ═══════════════════════════════════════════════════════════

// Sensor node positions as ratios of canvas [x, y]
const NODES = [
  [0.5, 0.5],   // center
  [0.2, 0.2], [0.8, 0.2],
  [0.2, 0.8], [0.8, 0.8],
  [0.5, 0.15], [0.5, 0.85],
  [0.15, 0.5], [0.85, 0.5],
];

// Workers (small dots) on site
const SITE_WORKERS = [
  [0.3, 0.35], [0.55, 0.3], [0.7, 0.6],
  [0.4, 0.7],  [0.6, 0.75], [0.25, 0.55],
  [0.75, 0.4], [0.5, 0.55],
];

function drawSitePlan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  side: 'antes' | 'ahora',
  progress: number,       // 0→1 (scroll-driven)
  frame: number,
) {
  const isAntes = side === 'antes';
  const ox = isAntes ? 0 : w;  // x origin for this half

  // Background
  ctx.fillStyle = isAntes ? '#0D0D0D' : '#030D18';
  ctx.fillRect(ox, 0, w, h);

  // Blueprint grid
  ctx.strokeStyle = isAntes ? 'rgba(60,60,60,0.4)' : 'rgba(26,48,80,0.5)';
  ctx.lineWidth = 0.5;
  const GRID = 32;
  for (let x = 0; x <= w; x += GRID) {
    ctx.beginPath(); ctx.moveTo(ox + x, 0); ctx.lineTo(ox + x, h); ctx.stroke();
  }
  for (let y = 0; y <= h; y += GRID) {
    ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox + w, y); ctx.stroke();
  }

  // Building footprint outline
  ctx.strokeStyle = isAntes ? '#3A3A3A' : '#2A4A70';
  ctx.lineWidth = 2;
  ctx.strokeRect(ox + w * 0.08, h * 0.1, w * 0.84, h * 0.8);

  // Coverage radius circles around each node
  NODES.forEach(([nx, ny], i) => {
    const px = ox + nx * w;
    const py = ny * h;
    const radius = Math.min(w, h) * 0.22;

    if (isAntes) {
      // ANTES: show blind spots — only a few nodes active, many gaps
      const hasNode = i < 3;  // only 3 nodes active "before"
      if (!hasNode) return;
      ctx.beginPath();
      ctx.arc(px, py, radius * 0.7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,59,48,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Red dot = active but limited
      ctx.fillStyle = 'rgba(255,59,48,0.8)';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // AHORA: progressive reveal of full coverage (driven by progress)
      const revealProg = Math.max(0, Math.min((progress - i * 0.09) / 0.14, 1));
      if (revealProg <= 0) return;

      // Coverage area — growing circle
      const r = radius * revealProg;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
      grad.addColorStop(0, `rgba(0,255,102,${0.1 * revealProg})`);
      grad.addColorStop(0.7, `rgba(0,255,102,${0.05 * revealProg})`);
      grad.addColorStop(1,   'rgba(0,255,102,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      // Node dot
      const pulse = 0.75 + 0.25 * Math.sin(frame * 0.04 + i * 0.8);
      ctx.fillStyle = `rgba(0,255,102,${revealProg * pulse})`;
      ctx.beginPath();
      ctx.arc(px, py, 5 * revealProg, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Connection mesh lines (AHORA only)
  if (!isAntes && progress > 0.15) {
    NODES.forEach(([nx, ny], i) => {
      NODES.forEach(([mx, my], j) => {
        if (j <= i) return;
        const dist = Math.hypot(nx - mx, ny - my);
        if (dist > 0.55) return;  // only connect nearby nodes
        const lineP = Math.max(0, Math.min((progress - Math.max(i, j) * 0.08 - 0.1) / 0.18, 1));
        if (lineP <= 0) return;
        ctx.beginPath();
        ctx.moveTo(ox + nx * w, ny * h);
        ctx.lineTo(ox + mx * w, my * h);
        ctx.strokeStyle = `rgba(0,255,102,${lineP * 0.25})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    });
  }

  // Workers
  SITE_WORKERS.forEach(([wx, wy], i) => {
    const px = ox + wx * w;
    const py = wy * h;

    if (isAntes) {
      // "Before": simple dot, no connection
      const inBlindSpot = i > 2;
      ctx.fillStyle = inBlindSpot ? 'rgba(255,59,48,0.7)' : 'rgba(255,107,0,0.9)';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      // X mark for uncovered workers
      if (inBlindSpot) {
        ctx.strokeStyle = 'rgba(255,59,48,0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
      }
    } else {
      // "After": orange dot with green connection line to nearest node
      const workerP = Math.max(0, Math.min((progress - i * 0.06 - 0.25) / 0.12, 1));
      if (workerP <= 0) return;
      ctx.fillStyle = `rgba(255,107,0,${workerP * 0.9})`;
      ctx.beginPath();
      ctx.arc(px, py, 4 * workerP, 0, Math.PI * 2);
      ctx.fill();

      // Find nearest active node
      let minD = Infinity, nnx = 0, nny = 0;
      NODES.forEach(([nx, ny]) => {
        const d = Math.hypot(wx - nx, wy - ny);
        if (d < minD) { minD = d; nnx = ox + nx * w; nny = ny * h; }
      });
      ctx.strokeStyle = `rgba(0,255,102,${workerP * 0.5})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(nnx, nny);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });

  // Label
  const label = isAntes ? 'ANTES' : 'AHORA';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.letterSpacing = '0.2em';
  ctx.fillStyle = isAntes ? '#3A3A3A' : '#2A4A70';
  ctx.fillText(label, ox + 16, 24);

  if (isAntes) {
    ctx.font = '400 9px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255,59,48,0.7)';
    ctx.fillText('PUNTOS CIEGOS: 62%', ox + 16, 40);
  } else {
    ctx.font = '400 9px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(0,255,102,0.8)';
    ctx.fillText('COBERTURA: 100%', ox + 16, 40);
  }
}

function CoverageCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  let raf = 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;

    const draw = () => {
      frame++;
      const W = canvas.width / 2;   // each half width
      const H = canvas.height;
      const p = progress.current;

      ctx.clearRect(0, 0, canvas.width, H);
      drawSitePlan(ctx, W, H, 'antes', p, frame);
      ctx.save();
      ctx.translate(W, 0);   // shift right for "ahora" panel
      ctx.restore();
      drawSitePlan(ctx, W, H, 'ahora', p, frame);

      // Divider line
      ctx.strokeStyle = '#2A4A70';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W, 0);
      ctx.lineTo(W, H);
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={760}
      height={340}
      style={{ width: '100%', maxWidth: 760, height: 'auto', display: 'block' }}
    />
  );
}

// ═══════════════════════════════════════════════════════════
//  COVERAGE SECTION — full page section
// ═══════════════════════════════════════════════════════════
export default function CoverageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      // SCROLL-CONTROLLED: drive canvas progress 0→1 as section scrolls into view
      gsap.to(progressRef, {
        current: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          end: 'bottom 30%',
          scrub: 1.5,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="cobertura"
      className="section-pad section-void"
      style={{ borderBottom: '3px solid var(--border2)' }}
    >
      <div className="section-wrap">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '3rem' }}
        >
          <div className="t-label" style={{ marginBottom: '0.75rem' }}>
            // 05 · NINGÚN CABO SUELTO
          </div>
          <h2 className="t-section">
            CERO PUNTOS<br />
            <span style={{ color: '#FF6B00' }}>CIEGOS</span>
          </h2>
          <p style={{
            marginTop: '1.25rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.88rem', color: '#6B7C93',
            maxWidth: 520, lineHeight: 1.65,
          }}>
            Antes, el 62% del sitio era invisible para el sistema.
            Con FinObra, cada metro cuadrado, cada trabajador y cada hora
            queda registrado en tiempo real.
          </p>
        </motion.div>

        {/* Coverage visualization canvas */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          style={{
            border: '2px solid var(--border2)',
            background: '#000E1C',
            overflow: 'hidden',
            marginBottom: '2rem',
          }}
        >
          <CoverageCanvas progress={progressRef} />
        </motion.div>

        {/* Stats row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(1, 1fr)',
          gap: '1px',
          background: 'var(--border2)',
          border: '2px solid var(--border2)',
        }}>
          {[
            { before: '62%',    after: '0%',   label: 'Puntos ciegos en la obra' },
            { before: '$180K',  after: '$0',   label: 'MXN/mes en multas IMSS' },
            { before: '4 días', after: '< 1h', label: 'Para generar reporte REPSE' },
            { before: '23%',    after: '100%', label: 'Trabajadores registrados' },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'var(--void)', padding: '1.5rem 2rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end', marginBottom: '0.4rem' }}>
                <div>
                  <div style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.56rem', letterSpacing: '0.16em',
                    color: '#6B7C93', textTransform: 'uppercase', marginBottom: '0.15rem',
                  }}>ANTES</div>
                  <div style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    fontWeight: 900, fontStyle: 'italic',
                    fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                    color: '#FF3B30', letterSpacing: '-0.03em', lineHeight: 1,
                  }}>{stat.before}</div>
                </div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '1.2rem', color: '#2A4A70', lineHeight: 1, marginBottom: '0.15rem',
                }}>→</div>
                <div>
                  <div style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.56rem', letterSpacing: '0.16em',
                    color: '#00FF66', textTransform: 'uppercase', marginBottom: '0.15rem',
                  }}>AHORA</div>
                  <div style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    fontWeight: 900, fontStyle: 'italic',
                    fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                    color: '#00FF66', letterSpacing: '-0.03em', lineHeight: 1,
                  }}>{stat.after}</div>
                </div>
              </div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.68rem', color: '#6B7C93',
              }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <style>{`
          @media (min-width: 640px) {
            #cobertura .section-wrap > div:last-child {
              grid-template-columns: repeat(2, 1fr) !important;
            }
          }
          @media (min-width: 1100px) {
            #cobertura .section-wrap > div:last-child {
              grid-template-columns: repeat(4, 1fr) !important;
            }
          }
        `}</style>
      </div>
    </section>
  );
}
