import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const COL_X = [75, 265, 455, 655];
const ROW_Y = [107, 263];

const KPIS = [
  { val: '847+',  label: 'Trabajadores activos',   color: 'var(--orange)' },
  { val: '100%',  label: 'Cumplimiento IMSS',       color: 'var(--green)' },
  { val: '$2.08M',label: 'MXN/año recuperado',      color: 'var(--gold)' },
  { val: '<2 s',  label: 'Sync offline → cloud',    color: 'var(--cream)' },
];

export default function Hero() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const vCols  = svg.querySelectorAll<SVGGElement>('.v-beam');
    const hBeams = svg.querySelectorAll<SVGGElement>('.h-beam');
    const nodes  = svg.querySelectorAll<SVGCircleElement>('.node');
    const paths  = svg.querySelectorAll<SVGPathElement>('.flow-path');
    const pkts   = svg.querySelectorAll<SVGCircleElement>('.packet');
    const grid   = svg.querySelector<SVGRectElement>('.grid-bg');

    gsap.set(vCols,  { y: -70, opacity: 0 });
    gsap.set(hBeams, { scaleX: 0, opacity: 0, transformOrigin: `${COL_X[0]}px center` });
    gsap.set(nodes,  { scale: 0, opacity: 0, transformOrigin: 'center center' });
    gsap.set(pkts,   { opacity: 0 });
    if (grid) gsap.set(grid, { opacity: 0 });

    paths.forEach(p => {
      const len = p.getTotalLength?.() ?? 400;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });

    const tl = gsap.timeline({ delay: 0.4 });

    tl.to(grid, { opacity: 0.1, duration: 0.8, ease: 'power2.out' }, 0);
    tl.to(vCols, { y: 0, opacity: 1, duration: 0.65, stagger: 0.13, ease: 'power3.out' }, 0.15);
    tl.to(hBeams, { scaleX: 1, opacity: 1, duration: 0.55, stagger: 0.18, ease: 'power3.out' }, 0.85);
    tl.to(nodes, { scale: 1, opacity: 1, duration: 0.32, stagger: 0.06, ease: 'back.out(1.6)' }, 1.35);
    tl.to(paths, { strokeDashoffset: 0, duration: 1.1, stagger: 0.22, ease: 'none' }, 1.65);

    tl.call(() => {
      const delays = [0, 0.7, 1.4];
      pkts.forEach((pkt, i) => {
        gsap.delayedCall(delays[i], () => {
          gsap.to(pkt, { opacity: 1, duration: 0.2, onComplete: () => loopPkt(pkt, i) });
        });
      });
    }, [], 2.8);

    function loopPkt(pkt: SVGCircleElement, idx: number) {
      if (idx === 0) {
        gsap.set(pkt, { attr: { cx: COL_X[0], cy: ROW_Y[0] } });
        gsap.to(pkt, { attr: { cx: COL_X[3] }, duration: 2.4, ease: 'power1.inOut',
          onComplete: () => gsap.delayedCall(0.4, () => loopPkt(pkt, idx)) });
      } else if (idx === 1) {
        gsap.set(pkt, { attr: { cx: COL_X[1], cy: ROW_Y[0] } });
        gsap.to(pkt, { attr: { cy: ROW_Y[1] }, duration: 1.6, ease: 'power1.inOut',
          onComplete: () => gsap.delayedCall(0.8, () => loopPkt(pkt, idx)) });
      } else {
        gsap.set(pkt, { attr: { cx: COL_X[0], cy: ROW_Y[1] } });
        gsap.to(pkt, { attr: { cx: COL_X[3] }, duration: 2.0, ease: 'power1.inOut',
          onComplete: () => gsap.delayedCall(0.5, () => loopPkt(pkt, idx)) });
      }
    }

    return () => { tl.kill(); };
  }, []);

  return (
    <section id="hero" style={{
      position: 'relative',
      overflow: 'hidden',
      borderBottom: '2px solid var(--border)',
      paddingTop: '80px',
    }}>
      <div className="scanline-overlay"><div className="scanline-line" /></div>

      <div className="section-wrap">
        <div className="hero-grid">

          {/* ── TEXT BLOCK ── */}
          <div>
            <div className="tag tag-orange" style={{ marginBottom: '1.5rem' }}>
              PLATAFORMA FINTECH · CONSTRUCCIÓN · MÉXICO 2026
            </div>

            <h1 className="t-display" style={{
              fontSize: 'clamp(4rem, 13vw, 8.5rem)',
              color: 'var(--cream)',
              marginBottom: '1.75rem',
            }}>
              FIN<span style={{ color: 'var(--orange)' }}>//</span>OBRA
            </h1>

            <p style={{
              fontSize: '0.95rem',
              lineHeight: 1.7,
              color: 'var(--muted)',
              maxWidth: '480px',
              marginBottom: '2.5rem',
              fontFamily: "'JetBrains Mono', monospace",
            }}>
              Control biométrico, nómina y cumplimiento REPSE/SIROC/IMSS para obras en México.{' '}
              <span style={{ color: 'var(--cream)' }}>Sin internet. Sin papel. Sin excusas.</span>
            </p>

            {/* KPI grid */}
            <div className="kpi-grid" style={{ marginBottom: '2.5rem' }}>
              {KPIS.map((k, i) => (
                <div key={i} className="kpi-cell">
                  <div className="metric-big" style={{ color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: '0.58rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '0.4rem' }}>
                    {k.label}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href="#cta" className="btn-primary">Solicitar Demo →</a>
              <a href="https://ruby.lease/finobra/estudio" className="btn-outline" target="_blank" rel="noopener">
                Ver Estudio ↗
              </a>
            </div>
          </div>

          {/* ── SVG DIAGRAM ── */}
          <div>
            <div className="tag" style={{ marginBottom: '0.6rem' }}>
              ARQUITECTURA EDGE // DATAFLOW EN TIEMPO REAL
            </div>
            <svg
              ref={svgRef}
              viewBox="0 0 760 360"
              width="100%"
              style={{ display: 'block', border: '2px solid var(--border2)', background: 'var(--blue)', maxHeight: '340px' }}
              aria-hidden="true"
            >
              <defs>
                <pattern id="bpgrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                  <circle cx="20" cy="20" r="1" fill="#2A4A70" />
                </pattern>
              </defs>

              {/* Blueprint grid */}
              <rect className="grid-bg" x="0" y="0" width="760" height="360" fill="url(#bpgrid)" />

              {/* Vertical I-beams */}
              {COL_X.map((cx, i) => (
                <g key={i} className="v-beam">
                  <rect x={cx - 26} y={18}  width={52} height={10} fill="#FF6B00" />
                  <rect x={cx - 6}  y={28}  width={12} height={300} fill="#FF6B00" />
                  <rect x={cx - 26} y={328} width={52} height={10} fill="#FF6B00" />
                </g>
              ))}

              {/* Horizontal connecting beams */}
              <g className="h-beam">
                <rect x={COL_X[0]} y={93}  width={COL_X[3] - COL_X[0]} height={8}  fill="#C9933A" />
                <rect x={COL_X[0]} y={101} width={COL_X[3] - COL_X[0]} height={12} fill="#C9933A" />
                <rect x={COL_X[0]} y={113} width={COL_X[3] - COL_X[0]} height={8}  fill="#C9933A" />
              </g>
              <g className="h-beam">
                <rect x={COL_X[0]} y={249} width={COL_X[3] - COL_X[0]} height={8}  fill="#C9933A" />
                <rect x={COL_X[0]} y={257} width={COL_X[3] - COL_X[0]} height={12} fill="#C9933A" />
                <rect x={COL_X[0]} y={269} width={COL_X[3] - COL_X[0]} height={8}  fill="#C9933A" />
              </g>

              {/* Intersection nodes */}
              {COL_X.map(cx => ROW_Y.map(cy => (
                <circle key={`${cx}-${cy}`} className="node" cx={cx} cy={cy} r={9} fill="#00FF66" stroke="#020C1B" strokeWidth={2} />
              )))}

              {/* Data flow paths */}
              <path className="flow-path" d={`M ${COL_X[0]},${ROW_Y[0]} L ${COL_X[3]},${ROW_Y[0]}`}
                stroke="#00FF66" strokeWidth="2.5" fill="none" strokeOpacity="0.6" />
              <path className="flow-path" d={`M ${COL_X[1]},${ROW_Y[0]} L ${COL_X[1]},${ROW_Y[1]}`}
                stroke="#FF6B00" strokeWidth="2.5" fill="none" strokeOpacity="0.6" />
              <path className="flow-path" d={`M ${COL_X[0]},${ROW_Y[1]} L ${COL_X[3]},${ROW_Y[1]}`}
                stroke="#00FF66" strokeWidth="2.5" fill="none" strokeOpacity="0.6" />

              {/* Data packets */}
              <circle className="packet" cx={COL_X[0]} cy={ROW_Y[0]} r={5} fill="#00FF66" />
              <circle className="packet" cx={COL_X[1]} cy={ROW_Y[0]} r={5} fill="#FF6B00" />
              <circle className="packet" cx={COL_X[0]} cy={ROW_Y[1]} r={5} fill="#00FF66" />

              {/* Column labels */}
              {(['OBRA', 'EDGE NODE', 'CLOUD', 'IMSS/SAT'] as const).map((label, i) => (
                <text key={label} x={COL_X[i]} y={352} textAnchor="middle"
                  fill="#6B7C93" fontSize="8.5" fontFamily="JetBrains Mono" letterSpacing="1.5">
                  {label}
                </text>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
