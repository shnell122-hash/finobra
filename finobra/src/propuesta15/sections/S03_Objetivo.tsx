import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S03_Objetivo() {
  return (
    <SectionWrapper id="objetivo">
      <div style={st.label}>// 03</div>
      <h2 style={st.sectionTitle}>Objetivo del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        Implementar un sistema digital que centralice y automatice la operación de las obras de CR,
        eliminando el riesgo de incumplimiento y dando información precisa para tomar mejores decisiones.
      </p>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
      }}>
        {[
          { t: 'Compliance automático', b: 'IMSS · SAT · SIROC · REPSE · SATIC con alertas en tiempo real' },
          { t: 'Expedientes digitales', b: 'Acceso inmediato, retención mínima de 5 años, disponibles en auditoría' },
          { t: 'Biometría en campo', b: 'Reconocimiento facial + huella + WiFi sensing, con respaldo offline' },
          { t: 'Nómina clase 1 y 5', b: 'Cálculo automático con estrategia fiscal integrada para ambas clases' },
          { t: 'Dashboard multi-obra', b: 'Rentabilidad y KPIs por obra en tiempo real desde cualquier dispositivo' },
          { t: 'Automatizaciones de CR', b: 'Flujos definidos en mesas de trabajo, específicos para la operación real de CR' },
        ].map((m, i) => (
          <div key={i} style={{ background: C.mid, padding: '1.25rem' }}>
            <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
              {m.t}
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
