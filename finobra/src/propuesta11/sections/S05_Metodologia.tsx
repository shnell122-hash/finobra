import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S05_Metodologia() {
  return (
    <SectionWrapper id="metodologia">
      <div style={st.label}>// 05</div>
      <h2 style={st.sectionTitle}>Metodología y<br /><span style={{ color: C.orange }}>Forma de Trabajo</span></h2>

      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Trabajamos de forma iterativa y progresiva. Avanzamos a la siguiente ubicación solo cuando
        la anterior está probada, estable y aprobada por escrito por Flor Ramírez. Las mesas de
        trabajo mensuales son el mecanismo de ajuste — no solo de revisión.
      </p>

      {/* Progress steps */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '2rem',
      }}>
        {[
          { num: '01', loc: 'Ethos', t: 'Sandbox interno', b: 'Probamos todo sin tocar datos de CR. La Fase 0 puede tomar lo que necesite.' },
          { num: '02', loc: 'CR Oficinas', t: 'Datos reales, sin obra', b: 'Integramos la nómina administrativa de CR. Nada en obra todavía.' },
          { num: '03', loc: 'Primera Obra', t: 'Campo real', b: 'Solo cuando CR aprueba el sistema en oficinas. Instalamos en una obra.' },
          { num: '04', loc: 'Segunda Obra', t: 'Multi-obra', b: 'Expandimos a la segunda obra. El sistema aprende de la primera.' },
          { num: '05', loc: 'Tercera Obra', t: 'Plataforma completa', b: 'Las 3 obras activas. Handoff y autonomía del equipo CR.' },
        ].map((m, i) => (
          <div key={i} style={{ background: C.mid, padding: '1.5rem', borderLeft: `3px solid ${C.orange}` }}>
            <div style={{ fontFamily: F.mono, fontSize: '0.6rem', color: C.muted, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              {m.loc}
            </div>
            <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.5rem', color: C.orange, marginBottom: '0.4rem', letterSpacing: '-0.04em', lineHeight: 1 }}>
              {m.num}
            </div>
            <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
              {m.t}
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
          </div>
        ))}
      </div>

      {/* Mesa de trabajo */}
      <div style={{
        padding: '1.25rem 1.5rem',
        background: 'rgba(201,147,58,0.06)',
        border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.gold}`,
        marginBottom: '1rem',
      }}>
        <div style={{ ...st.label, color: C.gold, marginBottom: '0.5rem' }}>
          Mesas de trabajo — 1 a 2 por mes
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
          Cada mes habrá entre 1 y 2 mesas de trabajo presenciales o remotas con el equipo de CR.
          Su objetivo es doble: revisar el avance del sistema{' '}
          <span style={{ color: C.cream }}>y resolver los dolores de cabeza operativos reales</span>{' '}
          de Construcciones Ramírez. Lo que se descubra en las mesas define las automatizaciones y
          ajustes del mes siguiente.
        </p>
      </div>

      {/* Principle */}
      <div style={{ padding: '1.25rem 1.5rem', background: C.blue, border: `1px solid ${C.border2}` }}>
        <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
          <span style={{ color: C.orange, fontWeight: 700 }}>Principio rector: </span>
          Si algo no funciona como esperábamos, lo rehacemos. Preferimos tomar un mes extra en
          una fase que instalar algo que no está listo en la siguiente. La aprobación de CR es
          el único semáforo que importa.
        </p>
      </div>
    </SectionWrapper>
  );
}
