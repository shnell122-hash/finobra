import React from 'react';
import { motion } from 'framer-motion';

const PHASES = [
  {
    num: '01',
    name: 'CDMX',
    label: 'FASE 1 · ACTIVO',
    period: 'Q1 2026',
    obras: '8–12 obras',
    workers: '800–1,200',
    arr: '$240K ARR',
    active: true,
    items: [
      'Piloto activo con 3 constructoras',
      'Integración IMSS/REPSE operativa',
      'Edge nodes desplegados en campo',
      'NPS 8.7 / 10 primeras obras',
    ],
  },
  {
    num: '02',
    name: 'MTY + GDL + PUE',
    label: 'FASE 2 · 2026 Q3',
    period: 'Q3 2026',
    obras: '30–45 obras',
    workers: '4,000–6,000',
    arr: '$650K ARR',
    active: false,
    items: [
      'Expansión a 3 ciudades simultáneas',
      'Canal de constructoras medianas',
      'Módulo fintech bancarización',
      'Equipo de campo regional',
    ],
  },
  {
    num: '03',
    name: 'NACIONAL',
    label: 'FASE 3 · 2027',
    period: 'Q1 2027',
    obras: '150–250 obras',
    workers: '25,000+',
    arr: '$1.2M ARR',
    active: false,
    items: [
      'Presencia en 8 estados clave',
      'API pública para integradores',
      'Alianzas con bancos y aseguradoras',
      'Data analytics para fondos de infra.',
    ],
  },
  {
    num: '04',
    name: 'LATAM',
    label: 'FASE 4 · 2028',
    period: '2028+',
    obras: '500+',
    workers: '100,000+',
    arr: '$4–8M ARR',
    active: false,
    items: [
      'Colombia · Perú · Chile primeros',
      'Modelo de licencia + local partner',
      'Adaptación regulatoria por país',
      'Series A para expansión regional',
    ],
  },
];

export default function GeoScope() {
  return (
    <section
      id="alcance"
      className="section-pad section-light"
      style={{ borderBottom: '3px solid #1A1A1A' }}
    >
      <div className="section-wrap">

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '3.5rem' }}
        >
          <div className="t-label-dark" style={{ marginBottom: '0.75rem' }}>// 03 · ALCANCE GEOGRÁFICO</div>
          <h2 className="t-section-dark">
            DE LA OBRA<br />
            <span style={{ color: '#FF6B00' }}>A LATINOAMÉRICA</span>
          </h2>
          <p style={{
            marginTop: '1.25rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.88rem',
            color: '#555',
            maxWidth: 500,
            lineHeight: 1.65,
          }}>
            Expansión disciplinada. Cada fase valida el modelo antes de escalar.
            El moat se construye en campo, no en PowerPoint.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(1, 1fr)',
          gap: '3px',
          background: '#1A1A1A',
          border: '3px solid #1A1A1A',
        }}>
          {PHASES.map((ph, i) => (
            <motion.div
              key={ph.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
              style={{
                background: ph.active ? '#FF6B00' : '#fff',
                padding: '2rem',
                color: ph.active ? '#1A1A1A' : '#1A1A1A',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Phase number bg */}
              <div style={{
                position: 'absolute',
                top: '-0.2em',
                right: '-0.1em',
                fontFamily: "'Inter Tight', sans-serif",
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: 'clamp(6rem, 14vw, 10rem)',
                letterSpacing: '-0.05em',
                lineHeight: 0.85,
                color: ph.active ? 'rgba(26,26,26,0.1)' : 'rgba(26,26,26,0.06)',
                userSelect: 'none',
                pointerEvents: 'none',
              }}>{ph.num}</div>

              <div style={{ position: 'relative', zIndex: 1 }}>
                {/* Tag */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  border: `2px solid ${ph.active ? '#1A1A1A' : '#1A1A1A'}`,
                  padding: '0.2rem 0.6rem',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.58rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: ph.active ? '#1A1A1A' : '#1A1A1A',
                  marginBottom: '1.25rem',
                }}>
                  {ph.active && <span style={{ display: 'inline-block', width: 6, height: 6, background: '#1A1A1A', borderRadius: '50%' }} />}
                  {ph.label}
                </div>

                <h3 style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                  color: '#1A1A1A',
                  marginBottom: '1rem',
                }}>{ph.name}</h3>

                <div style={{
                  display: 'flex',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                  marginBottom: '1.25rem',
                }}>
                  {[
                    { label: 'OBRAS',      val: ph.obras },
                    { label: 'WORKERS',    val: ph.workers },
                    { label: 'TARGET ARR', val: ph.arr },
                    { label: 'INICIO',     val: ph.period },
                  ].map(stat => (
                    <div key={stat.label}>
                      <div style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: '0.55rem',
                        fontWeight: 700,
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        color: ph.active ? 'rgba(26,26,26,0.6)' : '#888',
                        marginBottom: '0.15rem',
                      }}>{stat.label}</div>
                      <div style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        color: '#1A1A1A',
                      }}>{stat.val}</div>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: `1px solid ${ph.active ? 'rgba(26,26,26,0.25)' : '#E5E5E5'}`, paddingTop: '1rem' }}>
                  {ph.items.map(item => (
                    <div key={item} style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.72rem',
                      color: ph.active ? 'rgba(26,26,26,0.75)' : '#555',
                      lineHeight: 1.5,
                      display: 'flex',
                      gap: '0.5rem',
                      marginBottom: '0.35rem',
                    }}>
                      <span style={{ color: ph.active ? '#1A1A1A' : '#FF6B00', fontWeight: 700 }}>›</span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <style>{`
          @media (min-width: 768px) {
            #alcance .section-wrap > div:last-child {
              grid-template-columns: repeat(2, 1fr) !important;
            }
          }
          @media (min-width: 1200px) {
            #alcance .section-wrap > div:last-child {
              grid-template-columns: repeat(4, 1fr) !important;
            }
          }
        `}</style>
      </div>
    </section>
  );
}
