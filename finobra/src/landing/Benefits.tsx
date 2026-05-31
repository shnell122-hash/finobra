import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const METRICS = [
  { val: 40000, suffix: '+', prefix: '$', label: 'MXN/semana ahorrado en multas', sub: 'por obra activa', color: 'var(--green)' },
  { val: 847,   suffix: '+', prefix: '',  label: 'Trabajadores en piloto activo', sub: '3 obras CDMX + MTY', color: 'var(--orange)' },
  { val: 100,   suffix: '%', prefix: '',  label: 'Cumplimiento IMSS/REPSE', sub: 'en obras con FinObra', color: 'var(--green)' },
  { val: 72,    suffix: '%', prefix: '',  label: 'Menos tiempo administrativo', sub: 'superintendentes', color: 'var(--gold)' },
  { val: 2,     suffix: ' s', prefix: '<', label: 'Tiempo de sincronización',   sub: 'edge → cloud', color: 'var(--orange)' },
  { val: 68,    suffix: '%', prefix: '',  label: 'Trabajadores sin banco → con cuenta', sub: 'dentro de 30 días', color: 'var(--cream)' },
];

function Counter({ to, prefix = '', suffix = '', color }: { to: number; prefix?: string; suffix?: string; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      const dur = 1800;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        setCount(Math.round(to * ease));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);

  return (
    <div ref={ref} className="metric-big" style={{ color, fontVariantNumeric: 'tabular-nums' }}>
      {prefix}{count.toLocaleString('es-MX')}{suffix}
    </div>
  );
}

export default function Benefits() {
  return (
    <section id="metricas" className="section-pad" style={{ borderBottom: '2px solid var(--border)', background: 'var(--mid)' }}>
      <div className="section-wrap">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '3.5rem' }}
        >
          <div className="tag" style={{ marginBottom: '1rem' }}>// 04 · MÉTRICAS</div>
          <h2 className="t-section">
            RESULTADOS<br />
            <span style={{ color: 'var(--orange)' }}>COMPROBADOS</span>
          </h2>
          <p style={{ marginTop: '1.25rem', color: 'var(--muted)', fontSize: '0.9rem', maxWidth: '480px', lineHeight: 1.65 }}>
            Datos reales del piloto activo en obras de construcción residencial y comercial en México.
          </p>
        </motion.div>

        {/* Metrics grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1px', background: 'var(--border)' }}>
          {METRICS.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
              style={{
                background: 'var(--void)',
                padding: '1.75rem 2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <Counter to={m.val} prefix={m.prefix} suffix={m.suffix} color={m.color} />
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: '0.8rem', color: 'var(--cream)', lineHeight: 1.3 }}>
                {m.label}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--muted)', letterSpacing: '0.1em' }}>
                {m.sub}
              </div>
            </motion.div>
          ))}
        </div>

        <style>{`
          @media (min-width: 768px) {
            #metricas .section-wrap > div:last-child {
              grid-template-columns: repeat(3, 1fr) !important;
            }
          }
        `}</style>

        {/* Pilot info */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          style={{
            marginTop: '2rem',
            border: '2px solid var(--border2)',
            padding: '1.5rem 2rem',
            background: 'var(--void)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            alignItems: 'center',
          }}
        >
          <div>
            <div className="t-label" style={{ marginBottom: '0.3rem' }}>PILOTO ACTIVO</div>
            <div style={{ fontFamily: "'Inter Tight', sans-serif", fontWeight: 900, fontStyle: 'italic', fontSize: '1.25rem', color: 'var(--cream)', letterSpacing: '-0.02em' }}>
              3 obras · 847 trabajadores · CDMX + MTY
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['REPSE', 'SIROC', 'IMSS', 'STPS'].map(b => (
              <span key={b} className="comp-badge">✓ {b}</span>
            ))}
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.1em' }}>
              SISTEMA ACTIVO <span className="blink" style={{ color: 'var(--green)' }}>■</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
