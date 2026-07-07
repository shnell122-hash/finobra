import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { MONTHLY_BASE, HARDWARE_16 } from '../data/costs';
import { C, F, st } from '../tokens';

export default function S07_Costos() {
  return (
    <SectionWrapper id="costos">
      <div style={st.label}>// 07</div>
      <h2 style={st.sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        La propuesta original partía de un rango de <span style={{ color: C.cream }}>$28,000 a $38,000 / mes</span>.
        Con Construcciones Ramírez se cerró una <span style={{ color: C.cream, fontWeight: 700 }}>iguala base
        de $23,000 (IVA incluido)</span>, más un fijo de servicios de IA. A eso se suman los gastos variables
        de hardware.
      </p>

      {/* Modelo mensual v1.6 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1px', background: C.border, border: `1px solid ${C.border}`, marginBottom: '1rem' }}>
        {MONTHLY_BASE.map((m) => {
          const isTotal = m.kind === 'total';
          return (
            <div key={m.label} style={{
              background: isTotal ? C.mid : C.blue,
              padding: '1.25rem',
              borderLeft: `3px solid ${isTotal ? C.green : C.orange}`,
            }}>
              <div style={{ ...st.label, color: isTotal ? C.green : C.orange, marginBottom: '0.5rem' }}>{m.label}</div>
              <div style={{
                fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
                fontSize: isTotal ? '2rem' : '1.7rem', letterSpacing: '-0.04em',
                color: isTotal ? C.green : C.cream, lineHeight: 1,
              }}>
                {m.monto}
                <span style={{ fontFamily: F.mono, fontWeight: 400, fontSize: '0.6rem', fontStyle: 'normal', color: C.muted, marginLeft: '0.4rem' }}>/ mes</span>
              </div>
              <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, marginTop: '0.4rem', lineHeight: 1.5 }}>{m.nota}</p>
            </div>
          );
        })}
      </div>

      {/* Nota IVA / contratos */}
      <div style={{ padding: '1rem 1.5rem', background: 'rgba(0,255,102,0.04)', border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.green}`, marginBottom: '2rem' }}>
        <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.7 }}>
          <span style={{ color: '#8FA3BD', fontWeight: 700 }}>Base mensual $25,500 (IVA incluido): </span>
          iguala de $23,000 + $2,500 de servicios de IA/LLM. Contratos mes a mes, sin plazo fijo.
          Los gastos de hardware son variables y se cotizan por fase; los adquiere CR.
        </p>
      </div>

      {/* Hardware variable */}
      <div style={{ ...st.label, marginBottom: '0.5rem' }}>Gastos variables — Hardware (por fase · CR lo adquiere)</div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
          <thead>
            <tr>
              {['Concepto', 'Monto', 'Detalle'].map((h) => (
                <th key={h} style={{
                  fontFamily: F.mono, fontWeight: 700, fontSize: '0.55rem', letterSpacing: '0.18em',
                  color: C.muted, textTransform: 'uppercase', padding: '0.6rem 1rem', textAlign: 'left',
                  background: C.void, borderBottom: `1px solid ${C.border}`,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HARDWARE_16.map((it, i) => (
              <tr key={it.concepto} style={{ background: i % 2 === 0 ? C.void : C.mid }}>
                <td style={{ fontFamily: F.mono, fontSize: '0.78rem', color: C.cream, fontWeight: 700, padding: '0.65rem 1rem', borderBottom: `1px solid ${C.border}` }}>{it.concepto}</td>
                <td style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.orange, fontWeight: 700, padding: '0.65rem 1rem', borderBottom: `1px solid ${C.border}` }}>{it.monto}</td>
                <td style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, padding: '0.65rem 1rem', borderBottom: `1px solid ${C.border}` }}>{it.nota}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, lineHeight: 1.6, marginTop: '0.75rem' }}>
        Biométricos principales planeados: <span style={{ color: '#8FA3BD' }}>ZKTeco</span>. El Raspberry Pi 5 y el
        acelerador de IA se prueban primero en oficinas y migran a la primera obra cuando el compliance madura.
      </p>
    </SectionWrapper>
  );
}
