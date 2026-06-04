import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import PhaseCard from '../components/PhaseCard';
import Timeline from '../components/Timeline';
import { PHASES } from '../data/phases';
import { C, st } from '../tokens';

export default function S06_Fases() {
  return (
    <SectionWrapper id="fases" accent>
      <div style={st.label}>// 06</div>
      <h2 style={st.sectionTitle}>Fases del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>

      <Timeline />

      <p style={{ fontFamily: 'var(--mono, monospace)', fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7, marginBottom: '1.5rem' }}>
        Cada tarjeta muestra las actividades de Ethos, lo que necesitamos de CR y los criterios
        de aprobación antes de avanzar. Haz clic en{' '}
        <span style={{ color: C.orange }}>▼ Ver detalle</span> para expandir.
      </p>

      {PHASES.map(phase => (
        <PhaseCard key={phase.id} phase={phase} />
      ))}

      <div style={{
        marginTop: '1.5rem',
        padding: '1rem 1.25rem',
        background: C.blue,
        border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.border2}`,
      }}>
        <div style={{ ...st.label, color: C.muted, marginBottom: '0.5rem' }}>
          Nota sobre hardware
        </div>
        <p style={{ fontFamily: 'var(--mono, monospace)', fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
          El ownership de los kits de Fases 2–4 y el costo de cada uno se definen al inicio
          de cada fase respectiva, en mesa de trabajo con Construcciones Ramírez. El costo
          del primer kit (Fase 0) es inversión de CR y no está incluido en los honorarios.
        </p>
      </div>
    </SectionWrapper>
  );
}
