import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S01_Resumen() {
  return (
    <SectionWrapper id="resumen">
      <div style={st.label}>// 01</div>
      <h2 style={st.sectionTitle}>Resumen<br /><span style={{ color: C.orange }}>Ejecutivo</span></h2>

      <p style={{ ...st.body, marginBottom: '1.25rem' }}>
        FinObra es una plataforma digital diseñada específicamente para empresas constructoras como
        Construcciones Ramírez. Le dará control total sobre compliance laboral y fiscal (IMSS, SAT,
        SIROC, REPSE, SATIC), asistencia de personal con biometría, nómina clase 1 y clase 5, y
        rentabilidad de cada obra — desde un solo sistema, desde cualquier dispositivo.
      </p>

      <p style={{ ...st.body, marginBottom: '1.25rem' }}>
        El proyecto se desarrolla en{' '}
        <span style={{ color: C.cream, fontWeight: 700 }}>5 fases progresivas</span>, comenzando
        en las instalaciones de Ethos — sin tocar los datos de CR hasta que el sistema esté
        completamente probado. Avanzamos de fase solo cuando Flor Ramírez aprueba formalmente.
      </p>

      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Los plazos son estimados, no compromisos rígidos. Si algo no funciona como esperábamos,
        lo rehacemos antes de seguir. Los contratos son mes a mes. Queremos que esto funcione,
        no que se firme.
      </p>

      {/* Key principles grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
      }}>
        {[
          { t: 'Experimental por diseño', b: 'Fase 0 es un sandbox seguro. Aprendemos antes de comprometer datos de CR.' },
          { t: 'Contratos mes a mes', b: 'Sin amarres de largo plazo. Se factura solo por el trabajo entregado cada mes.' },
          { t: 'Aprobación en cada etapa', b: 'Flor Ramírez aprueba por escrito antes de avanzar a la siguiente fase.' },
          { t: '1–2 mesas por mes', b: 'Sesiones de trabajo dedicadas a resolver los dolores reales de CR.' },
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
