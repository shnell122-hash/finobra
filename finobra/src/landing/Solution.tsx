import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const REVEAL = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
};

const MODULES = [
  {
    num: '01',
    tag: 'BIOMETRÍA EDGE',
    title: 'Identificación sin internet',
    body: 'Lectores biométricos con procesamiento local. Huellas + reconocimiento facial almacenados en dispositivo. Sincronización automática cuando hay señal.',
    badges: ['OFFLINE FIRST', 'HUELLA + FACIAL', 'EDGE COMPUTE'],
    color: 'var(--orange)',
  },
  {
    num: '02',
    tag: 'COMPLIANCE AUTOMÁTICO',
    title: 'REPSE · SIROC · IMSS sin esfuerzo',
    body: 'Generación automática de reportes REPSE y SIROC. Alertas en tiempo real de inconsistencias antes de que se conviertan en multas.',
    badges: ['REPSE AUTO', 'SIROC DIGITAL', 'IMSS REAL-TIME'],
    color: 'var(--green)',
  },
  {
    num: '03',
    tag: 'FINTECH PYME',
    title: 'Nómina y anticipos en 24h',
    body: 'Dispersión de nómina directa a cuenta digital. Anticipo de hasta 40% del salario ganado, disponible el mismo día. Sin banco tradicional requerido.',
    badges: ['ANTICIPOS INMEDIATOS', 'SIN BANCO', 'SPEI NATIVO'],
    color: 'var(--gold)',
  },
];

function Semaphore() {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'red' | 'yellow' | 'green'>('red');

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      setTimeout(() => setPhase('yellow'), 800);
      setTimeout(() => setPhase('green'),  1800);
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const dot = (color: 'red' | 'yellow' | 'green') => {
    const active = phase === color || (color === 'red' && phase === 'red') ||
      (color === 'yellow' && (phase === 'yellow')) ||
      (color === 'green' && phase === 'green');
    const hex = color === 'red' ? 'var(--red)' : color === 'yellow' ? 'var(--gold)' : 'var(--green)';
    return (
      <div style={{
        width: 44,
        height: 44,
        background: active ? hex : 'var(--border)',
        boxShadow: active ? `0 0 20px ${hex}` : 'none',
        transition: 'background 400ms ease-out, box-shadow 400ms ease-out',
      }} />
    );
  };

  const labels = {
    red: 'DETECTANDO',
    yellow: 'VERIFICANDO',
    green: 'CUMPLIMIENTO TOTAL',
  };

  return (
    <div ref={ref} style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0',
    }}>
      <div style={{
        background: 'var(--mid)',
        border: '2px solid var(--border2)',
        padding: '1rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        alignItems: 'center',
      }}>
        {dot('red')}
        {dot('yellow')}
        {dot('green')}
      </div>
      <div className="tag tag-green" style={{
        marginTop: '0.75rem',
        transition: 'color 400ms ease-out, border-color 400ms ease-out',
        borderColor: phase === 'green' ? 'var(--green)' : 'var(--border2)',
        color: phase === 'green' ? 'var(--green)' : 'var(--muted)',
      }}>
        {labels[phase]}
      </div>
    </div>
  );
}

function ComplianceStamps() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const stamps = [
    { label: 'REPSE', sub: 'Registro Patronal', delay: '0ms' },
    { label: 'SIROC', sub: 'Seguridad y Salud', delay: '120ms' },
    { label: 'IMSS', sub: 'Cuotas al corriente', delay: '240ms' },
    { label: 'STPS', sub: 'Reglamento laboral', delay: '360ms' },
  ];

  return (
    <div ref={ref} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
      {stamps.map((s) => (
        <div key={s.label} style={{
          border: '2px solid var(--green)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          animationDelay: s.delay,
          animationName: visible ? 'stamp-in' : 'none',
          animationDuration: '200ms',
          animationTimingFunction: 'ease-out',
          animationFillMode: 'both',
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'scale(0.85) rotate(-3deg)',
          transition: `opacity 200ms ease-out ${s.delay}, transform 200ms ease-out ${s.delay}`,
        }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            fontSize: '1.2rem',
            color: 'var(--green)',
            letterSpacing: '0.05em',
          }}>
            ✓ {s.label}
          </div>
          <div style={{ fontSize: '0.6rem', color: 'var(--muted)', letterSpacing: '0.12em' }}>
            {s.sub}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Solution() {
  return (
    <section id="solucion" className="section-pad" style={{ borderBottom: '2px solid var(--border)', background: 'var(--mid)' }}>
      <div className="section-wrap">
        <motion.div {...REVEAL} style={{ marginBottom: '3.5rem' }}>
          <div className="tag" style={{ marginBottom: '1rem' }}>// 02 · SOLUCIÓN</div>
          <h2 className="t-section">
            CONTROL TOTAL<br />
            <span style={{ color: 'var(--green)' }}>EN CAMPO</span>
          </h2>
          <p style={{ marginTop: '1.25rem', color: 'var(--muted)', fontSize: '0.9rem', maxWidth: '500px', lineHeight: 1.65 }}>
            Tres módulos integrados que transforman el caos operativo en compliance automático y liquidez para tus trabajadores.
          </p>
        </motion.div>

        {/* Semaphore + stamps visual */}
        <motion.div
          {...REVEAL}
          transition={{ ...REVEAL.transition, delay: 0.15 }}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '2rem',
            alignItems: 'center',
            border: '2px solid var(--border2)',
            padding: '2rem',
            marginBottom: '3rem',
            background: 'var(--void)',
          }}
        >
          <div style={{ display: 'flex', gap: '3rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Semaphore />
            <div style={{ flex: 1, minWidth: '280px' }}>
              <div className="t-label" style={{ marginBottom: '0.75rem' }}>ESTADO DE CUMPLIMIENTO</div>
              <ComplianceStamps />
            </div>
          </div>
        </motion.div>

        {/* Module cards */}
        <div className="grid-3">
          {MODULES.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: i * 0.13 }}
              className="card-void"
              style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="tag" style={{ borderColor: m.color, color: m.color }}>{m.tag}</div>
                <span style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontSize: '2.8rem',
                  color: m.color,
                  opacity: 0.18,
                  lineHeight: 1,
                }}>{m.num}</span>
              </div>

              <h3 style={{
                fontFamily: "'Inter Tight', sans-serif",
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: '1.3rem',
                letterSpacing: '-0.02em',
                color: 'var(--cream)',
              }}>{m.title}</h3>

              <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.65 }}>{m.body}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: 'auto' }}>
                {m.badges.map(b => (
                  <span key={b} className="tag" style={{ borderColor: m.color, color: m.color, fontSize: '0.55rem' }}>
                    {b}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
