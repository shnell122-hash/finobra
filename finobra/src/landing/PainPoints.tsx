import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PAINS = [
  {
    num: '01',
    title: 'MULTAS IMSS CADA SEMANA',
    body: 'Las constructoras pagan $40,000–$180,000 MXN semanales en multas por registros manuales incorrectos, trabajadores fantasma y nóminas que no cuadran con SIROC.',
    stat: '$180K',
    statLabel: 'MXN en multas por obra/mes',
    color: '#FF3B30',
  },
  {
    num: '02',
    title: 'OBRAS SIN CONECTIVIDAD',
    body: 'El 73% de las obras en México no tienen internet estable. Los sistemas SaaS tradicionales fallan. Los datos se pierden. El compliance se acumula como deuda.',
    stat: '73%',
    statLabel: 'de obras sin conectividad estable',
    color: '#FF6B00',
  },
  {
    num: '03',
    title: 'TRABAJADORES SIN BANCO',
    body: '8 de cada 10 trabajadores de construcción en México son no-bancarizados. Cobran en efectivo, sin historial crediticio, sin protección financiera real.',
    stat: '80%',
    statLabel: 'trabajadores sin cuenta bancaria',
    color: '#C9933A',
  },
];

function PainCard({ pain, index }: { pain: typeof PAINS[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
      style={{
        background: '#fff',
        border: `3px solid ${index === 0 ? '#1A1A1A' : '#1A1A1A'}`,
        padding: '2.5rem 2rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Giant background number */}
      <div className="pain-num" style={{
        position: 'absolute',
        bottom: '-0.15em',
        right: '-0.05em',
        fontSize: 'clamp(7rem, 16vw, 12rem)',
        lineHeight: 0.8,
        userSelect: 'none',
        pointerEvents: 'none',
      }}>{pain.num}</div>

      {/* Tag */}
      <div style={{
        display: 'inline-block',
        background: '#1A1A1A',
        color: '#E5E5E5',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.58rem',
        fontWeight: 700,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        padding: '0.2rem 0.6rem',
        marginBottom: '1.5rem',
      }}>PUNTO DE DOLOR {pain.num}</div>

      {/* Stat */}
      <div style={{
        fontFamily: "'Inter Tight', sans-serif",
        fontWeight: 900,
        fontStyle: 'italic',
        fontSize: 'clamp(3rem, 7vw, 5rem)',
        letterSpacing: '-0.04em',
        lineHeight: 1,
        color: pain.color,
        marginBottom: '0.25rem',
      }}>{pain.stat}</div>

      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: '#1A1A1A',
        opacity: 0.55,
        marginBottom: '1.5rem',
      }}>{pain.statLabel}</div>

      <h3 style={{
        fontFamily: "'Inter Tight', sans-serif",
        fontWeight: 900,
        fontStyle: 'italic',
        fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)',
        letterSpacing: '-0.02em',
        color: '#1A1A1A',
        marginBottom: '0.75rem',
        lineHeight: 1.1,
      }}>{pain.title}</h3>

      <p style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.78rem',
        color: '#555',
        lineHeight: 1.65,
        maxWidth: 380,
        position: 'relative',
        zIndex: 1,
      }}>{pain.body}</p>
    </motion.div>
  );
}

export default function PainPoints() {
  return (
    <section
      id="dolor"
      className="section-pad section-light"
      style={{ borderBottom: '3px solid #1A1A1A' }}
    >
      <div className="section-wrap">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '4rem' }}
        >
          <div className="t-label-dark" style={{ marginBottom: '0.75rem' }}>
            // 01 · EL PROBLEMA
          </div>
          <h2 className="t-section-dark">
            LA CONSTRUCCIÓN<br />
            <span style={{ color: '#FF6B00' }}>OPERA EN EL CAOS</span>
          </h2>
          <p style={{
            marginTop: '1.25rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.88rem',
            color: '#555',
            maxWidth: 540,
            lineHeight: 1.65,
          }}>
            México tiene 7M+ de trabajadores en construcción. El 92% opera en informalidad parcial.
            Los sistemas de gestión actuales no fueron diseñados para el campo.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(1, 1fr)',
          gap: '3px',
          background: '#1A1A1A',
          border: '3px solid #1A1A1A',
        }}>
          {PAINS.map((p, i) => (
            <PainCard key={p.num} pain={p} index={i} />
          ))}
        </div>

        <style>{`
          @media (min-width: 768px) {
            #dolor .section-wrap > div:last-child {
              grid-template-columns: repeat(3, 1fr) !important;
            }
          }
        `}</style>

        {/* Total cost banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          style={{
            marginTop: '3px',
            background: '#1A1A1A',
            padding: '1.75rem 2rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#6B7C93',
              marginBottom: '0.3rem',
            }}>COSTO TOTAL POR INCUMPLIMIENTO</div>
            <div style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
              letterSpacing: '-0.03em',
              color: '#F7F4EF',
            }}>$2.1B MXN/año en multas evitables</div>
          </div>
          <a href="#solucion" className="btn-primary" style={{ fontSize: '0.72rem' }}>
            Ver la Solución →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
