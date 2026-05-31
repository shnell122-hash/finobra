import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const REVEAL = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
};

const PROBLEMS = [
  {
    num: '01',
    tag: 'MULTAS IMSS / REPSE',
    title: 'Incumplimiento automático',
    body: 'Cada obra en México sin control biométrico genera multas promedio de $40,000–$120,000 MXN por semana. IMSS cruza datos en tiempo real.',
    stat: '85%',
    statLabel: 'de obras tienen algún incumplimiento activo',
    color: 'var(--red)',
    chaos: true,
  },
  {
    num: '02',
    tag: 'ADMINISTRACIÓN MANUAL',
    title: 'Superintendentes de secretarios',
    body: '72% del tiempo de un superintendente se va en papeleo: listas, firmas, registros. Tiempo que debería estar en la obra.',
    stat: '72%',
    statLabel: 'del tiempo en tareas que no agregan valor',
    color: 'var(--orange)',
    chaos: false,
  },
  {
    num: '03',
    tag: 'SIN ACCESO FINANCIERO',
    title: 'Trabajadores sin banco',
    body: '68% de los trabajadores de construcción no tienen cuenta bancaria. Los anticipos llegan tarde, la rotación es constante.',
    stat: '68%',
    statLabel: 'no bancarizados · rotación >40% trimestral',
    color: 'var(--gold)',
    chaos: false,
  },
];

function ChaosNumber({ base }: { base: number }) {
  const [val, setVal] = useState(base);

  useEffect(() => {
    const id = setInterval(() => {
      setVal(base + Math.floor((Math.random() - 0.5) * base * 0.3));
    }, 200);
    return () => clearInterval(id);
  }, [base]);

  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{val.toLocaleString('es-MX')}</span>;
}

function LossMeter() {
  const ref = useRef<HTMLDivElement>(null);
  const [loss, setLoss] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { setStarted(true); obs.disconnect(); }
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    // ~$40,000 MXN/week = ~$5,714/day = ~$238/hr = ~$3.97/min → ~$330/5s tick
    const id = setInterval(() => setLoss(l => l + 330 + Math.floor(Math.random() * 200)), 500);
    return () => clearInterval(id);
  }, [started]);

  return (
    <div ref={ref} style={{
      border: '2px solid var(--red)',
      padding: '2rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      background: 'rgba(255,59,48,0.04)',
    }}>
      <div className="tag tag-red">PÉRDIDA ACUMULADA EN ESTA VISITA</div>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 700,
        fontSize: 'clamp(2rem, 6vw, 3.5rem)',
        color: 'var(--red)',
        letterSpacing: '-0.02em',
        lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
      }}>
        $<span>{loss.toLocaleString('es-MX')}</span>
        <span style={{ fontSize: '1.2rem', opacity: 0.6 }}> MXN</span>
      </div>
      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: '0.1em' }}>
        Promedio por obra no digitalizada · <span style={{ color: 'var(--red)' }}>$40K–$120K MXN/semana</span>
      </div>
    </div>
  );
}

export default function Problem() {
  return (
    <section id="problema" className="section-pad" style={{ borderBottom: '2px solid var(--border)' }}>
      <div className="section-wrap">
        <motion.div {...REVEAL} style={{ marginBottom: '3.5rem' }}>
          <div className="tag" style={{ marginBottom: '1rem' }}>// 01 · PROBLEMA</div>
          <h2 className="t-section">
            LA OBRA PIERDE<br />
            <span style={{ color: 'var(--red)' }}>DINERO A DIARIO</span>
          </h2>
          <p style={{ marginTop: '1.25rem', color: 'var(--muted)', fontSize: '0.9rem', maxWidth: '520px', lineHeight: 1.65 }}>
            Sin control digital, cada obra en México es una fuente constante de multas, robos de tiempo y trabajadores sin acceso financiero.
          </p>
        </motion.div>

        {/* Problem cards */}
        <div className="grid-3" style={{ marginBottom: '3rem' }}>
          {PROBLEMS.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: i * 0.12 }}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="tag" style={{ borderColor: p.color, color: p.color }}>
                  {p.tag}
                </div>
                <span style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontSize: '3.5rem',
                  color: p.color,
                  opacity: 0.15,
                  lineHeight: 1,
                }}>
                  {p.num}
                </span>
              </div>

              <h3 style={{
                fontFamily: "'Inter Tight', sans-serif",
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: '1.4rem',
                letterSpacing: '-0.02em',
                color: 'var(--cream)',
              }}>
                {p.title}
              </h3>

              <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.65 }}>
                {p.body}
              </p>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  fontSize: '2rem',
                  color: p.color,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                }}>
                  {p.chaos ? <ChaosNumber base={85} /> : p.stat}
                </div>
                <div style={{ fontSize: '0.62rem', color: 'var(--muted)', letterSpacing: '0.1em', marginTop: '0.3rem' }}>
                  {p.statLabel}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Loss meter */}
        <motion.div {...REVEAL} transition={{ ...REVEAL.transition, delay: 0.3 }}>
          <LossMeter />
        </motion.div>
      </div>
    </section>
  );
}
