import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend,
} from 'recharts';

const REAL_DATA = [
  { q: 'Q1 26', saas: 40,   nomina: 0,    fintech: 0,    data: 0 },
  { q: 'Q2 26', saas: 80,   nomina: 30,   fintech: 0,    data: 0 },
  { q: 'Q3 26', saas: 150,  nomina: 80,   fintech: 20,   data: 0 },
  { q: 'Q4 26', saas: 250,  nomina: 160,  fintech: 80,   data: 0 },
  { q: 'Q1 27', saas: 380,  nomina: 280,  fintech: 180,  data: 0 },
  { q: 'Q2 27', saas: 520,  nomina: 420,  fintech: 340,  data: 20 },
  { q: 'Q3 27', saas: 680,  nomina: 560,  fintech: 560,  data: 50 },
  { q: 'Q4 27', saas: 850,  nomina: 720,  fintech: 820,  data: 80 },
  { q: 'A3 28', saas: 1400, nomina: 1200, fintech: 4200, data: 1200 },
];
const ZERO_DATA = REAL_DATA.map(d => ({ ...d, saas: 0, nomina: 0, fintech: 0, data: 0 }));

const STREAMS = [
  { key: 'saas',    label: 'SaaS Plataforma', color: '#1A3050' },
  { key: 'nomina',  label: 'Nómina / Fintech', color: '#2A4A70' },
  { key: 'fintech', label: 'Fintech Float',    color: '#FF6B00' },
  { key: 'data',    label: 'Data Analytics',   color: '#00FF66' },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s: number, p: any) => s + (p.value || 0), 0);
  return (
    <div style={{
      background: '#001F3F',
      border: '2px solid #2A4A70',
      padding: '0.75rem 1rem',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.7rem',
    }}>
      <div style={{ color: '#FF6B00', fontWeight: 700, marginBottom: '0.4rem', letterSpacing: '0.1em' }}>
        {label}
      </div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: '#F7F4EF', display: 'flex', gap: '0.75rem', justifyContent: 'space-between' }}>
          <span style={{ color: '#6B7C93' }}>{p.name}</span>
          <span style={{ color: p.fill === '#00FF66' ? '#00FF66' : '#F7F4EF' }}>${p.value}K</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid #2A4A70', marginTop: '0.4rem', paddingTop: '0.4rem', color: '#FF6B00', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
        <span>TOTAL</span>
        <span>${total.toLocaleString('es-MX')}K</span>
      </div>
    </div>
  );
}

export default function Revenue() {
  const [data, setData] = useState(ZERO_DATA);
  const triggered = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !triggered.current) {
        triggered.current = true;
        // Small delay so the section is visible before bars grow
        setTimeout(() => setData(REAL_DATA), 200);
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="revenue"
      ref={sectionRef}
      className="section-pad section-dark"
      style={{ borderBottom: '3px solid var(--border2)' }}
    >
      <div className="section-wrap">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '3.5rem' }}
        >
          <div className="t-label" style={{ marginBottom: '0.75rem' }}>// 02 · PROYECCIÓN DE INGRESOS</div>
          <h2 className="t-section">
            CAMINO A<br />
            <span style={{ color: '#FF6B00' }}>$1.2M ARR</span>
          </h2>
          <p style={{
            marginTop: '1.25rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.88rem',
            color: '#6B7C93',
            maxWidth: 520,
            lineHeight: 1.65,
          }}>
            4 flujos de ingreso que se apilan: SaaS, Nómina procesada, Float fintech y Data analytics.
            El modelo escala sin costo marginal significativo.
          </p>
        </motion.div>

        {/* KPI Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(1, 1fr)',
            gap: '1px',
            background: 'var(--border2)',
            border: '2px solid var(--border2)',
            marginBottom: '3rem',
          }}
        >
          {[
            { val: '$1.2M',  label: 'ARR Año 3',       sub: 'USD' },
            { val: '8,000+', label: 'Obras TAM México', sub: 'obras activas simultáneas' },
            { val: '80%',    label: 'Margen Bruto',      sub: 'modelo SaaS/Fintech' },
            { val: '18 M',   label: 'Payback',           sub: 'meses promedio' },
          ].map(kpi => (
            <div key={kpi.label} style={{
              background: 'var(--mid)',
              padding: '1.5rem 2rem',
            }}>
              <div style={{
                fontFamily: "'Inter Tight', sans-serif",
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)',
                letterSpacing: '-0.03em',
                color: '#FF6B00',
                lineHeight: 1,
                marginBottom: '0.3rem',
              }}>{kpi.val}</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: '0.75rem',
                color: '#F7F4EF',
                marginBottom: '0.15rem',
              }}>{kpi.label}</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.6rem',
                color: '#6B7C93',
                letterSpacing: '0.08em',
              }}>{kpi.sub}</div>
            </div>
          ))}
          <style>{`
            @media (min-width: 640px) {
              #revenue .section-wrap > div:nth-child(2) {
                grid-template-columns: repeat(2, 1fr) !important;
              }
            }
            @media (min-width: 1024px) {
              #revenue .section-wrap > div:nth-child(2) {
                grid-template-columns: repeat(4, 1fr) !important;
              }
            }
          `}</style>
        </motion.div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          style={{
            border: '2px solid var(--border2)',
            background: 'var(--void)',
            padding: '2rem 1.5rem 1.5rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <div className="t-label" style={{ marginBottom: '0.3rem' }}>INGRESOS PROYECTADOS</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.72rem',
                color: '#6B7C93',
              }}>USD miles · Stacked por flujo de ingreso</div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {STREAMS.map(s => (
                <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ width: 10, height: 10, background: s.color, flexShrink: 0 }} />
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem', color: '#6B7C93', letterSpacing: '0.08em' }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barSize={28}>
                <CartesianGrid strokeDasharray="0" stroke="#1A3050" vertical={false} />
                <XAxis
                  dataKey="q"
                  tick={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fill: '#6B7C93' }}
                  axisLine={{ stroke: '#2A4A70' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fill: '#6B7C93' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={v => `$${v}K`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(42,74,112,0.15)' }} />
                {STREAMS.map(s => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    stackId="a"
                    name={s.label}
                    fill={s.color}
                    isAnimationActive={true}
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Revenue streams breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          style={{ marginTop: '1px', display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1px', background: 'var(--border2)' }}
        >
          {[
            {
              key: 'SaaS',
              color: '#1A3050',
              price: '$89–$249 MXN/obra/mes',
              desc: 'Suscripción por obra activa. Incluye biometría, nómina, compliance y reportes.',
            },
            {
              key: 'NÓMINA',
              color: '#2A4A70',
              price: '0.8% del pago procesado',
              desc: 'Procesamos nómina directamente. Volumen objetivo: $42M MXN/mes en Año 3.',
            },
            {
              key: 'FINTECH FLOAT',
              color: '#FF6B00',
              price: 'Float + 18% anual efectivo',
              desc: 'Cuentas de trabajadores bancarizados. Float sobre saldos + interchange + crédito nómina.',
            },
            {
              key: 'DATA',
              color: '#00FF66',
              price: '$5,000–$25,000 MXN/informe',
              desc: 'Insights laborales anonimizados para aseguradoras, bancos y fondos de infraestructura.',
            },
          ].map(s => (
            <div key={s.key} style={{
              background: 'var(--void)',
              padding: '1.5rem 2rem',
              display: 'flex',
              gap: '1.25rem',
              alignItems: 'flex-start',
            }}>
              <div style={{ width: 4, height: '100%', minHeight: 48, background: s.color, flexShrink: 0 }} />
              <div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  fontSize: '0.62rem',
                  letterSpacing: '0.2em',
                  color: s.color === '#1A3050' || s.color === '#2A4A70' ? '#6B7C93' : s.color,
                  textTransform: 'uppercase',
                  marginBottom: '0.3rem',
                }}>{s.key}</div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: '#F7F4EF',
                  marginBottom: '0.3rem',
                }}>{s.price}</div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.72rem',
                  color: '#6B7C93',
                  lineHeight: 1.5,
                }}>{s.desc}</div>
              </div>
            </div>
          ))}

          <style>{`
            @media (min-width: 768px) {
              #revenue .section-wrap > div:last-child {
                grid-template-columns: repeat(2, 1fr) !important;
              }
            }
            @media (min-width: 1280px) {
              #revenue .section-wrap > div:last-child {
                grid-template-columns: repeat(4, 1fr) !important;
              }
            }
          `}</style>
        </motion.div>

      </div>
    </section>
  );
}
