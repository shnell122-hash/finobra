import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S05_Metodologia() {
  return (
    <SectionWrapper id="metodologia">
      <div style={st.label}>// 05</div>
      <h2 style={st.sectionTitle}>Metodología y<br /><span style={{ color: C.orange }}>Forma de Trabajo</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        El hardware sigue el mismo camino que el riesgo:{' '}
        <span style={{ color: C.cream }}>Ethos primero, oficinas CR después, obras al final.</span>{' '}
        Los datos de CR y el compliance arrancan desde la segunda mitad de la Fase 0 —
        no esperamos a la Fase 1 para conectar. Las obras de campo llegan cuando Flor aprueba
        que el sistema funciona, no cuando el calendario lo pide.
      </p>
      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Las mesas de trabajo mensuales son el mecanismo de ajuste. Lo que se descubre en cada mesa
        define lo que se construye el mes siguiente. Si algo necesita más tiempo, lo toma.
      </p>

      {/* Hardware progression — 3 layers */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '1.5rem',
      }}>
        {[
          { layer: 'Capa 1', loc: 'Instalaciones Ethos', t: 'Kit 1 en Ethos', b: 'Servidor, RPi, IMSS/SAT/SIROC/REPSE/RuView. Probado con nómina de Ethos. Desde aquí arrancan también los datos de CR.' },
          { layer: 'Capa 2', loc: 'Oficinas CR · Desde mitad Fase 0', t: 'Kit 2 en oficinas CR', b: 'Raspberry Pi + biométrico en las oficinas de Flor. Compliance clase 1, timbrado y dashboards con datos reales.' },
          { layer: 'Capa 3', loc: 'Obras · Solo tras aprobación', t: 'Kit 3+ en campo', b: 'Solo cuando Fase 1 lleva 30 días estable y Flor aprueba los dashboards por escrito. No antes.' },
        ].map((m, i) => (
          <div key={i} style={{ background: C.mid, padding: '1.5rem', borderLeft: `3px solid ${i === 2 ? C.green : C.orange}` }}>
            <div style={{ fontFamily: F.mono, fontSize: '0.58rem', color: C.muted, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              {m.layer}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: '0.6rem', color: i === 2 ? C.green : C.orange, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              {m.loc}
            </div>
            <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
              {m.t}
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
          </div>
        ))}
      </div>

      {/* Progress steps */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '1.5rem',
      }}>
        {[
          { num: '00', loc: 'Fase 0 — 1ª mitad', t: 'Ethos + setup', b: 'Servidor, Kit 1 en Ethos, todas las integraciones. Nómina Ethos validando el sistema.', accent: C.orange },
          { num: '00½', loc: 'Fase 0 — 2ª mitad', t: 'Oficinas CR en vivo', b: 'Kit 2 en oficinas Flor. Datos de CR, compliance real, timbrado SAT desde aquí.', accent: C.orange },
          { num: '01', loc: 'Fase 1', t: 'Consolidar oficinas CR', b: '30 días de compliance sin incidencias. Dashboards aprobados. Preparación para obra.', accent: C.orange },
          { num: '02', loc: 'Fase 2 — tras aprobación', t: 'Primera obra', b: 'Kit 3 en campo. Solo cuando Flor firma los dashboards y la Fase 1 está estable.', accent: C.green },
          { num: '03–04', loc: 'Fases 3–4', t: 'Segunda y tercera obra', b: 'El sistema tiene experiencia de campo. Escalamos con confianza.', accent: C.gold },
        ].map((m, i) => (
          <div key={i} style={{ background: C.void, padding: '1.25rem', borderLeft: `2px solid ${m.accent}` }}>
            <div style={{ fontFamily: F.mono, fontSize: '0.58rem', color: C.muted, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              {m.loc}
            </div>
            <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.3rem', color: m.accent, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: '0.3rem' }}>
              {m.num}
            </div>
            <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '0.9rem', color: C.cream, marginBottom: '0.3rem' }}>
              {m.t}
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.66rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
          </div>
        ))}
      </div>

      {/* Hardware gate — prominent */}
      <div style={{
        padding: '1.25rem 1.5rem',
        background: 'rgba(0,255,102,0.04)',
        border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.green}`,
        marginBottom: '1rem',
      }}>
        <div style={{ ...st.label, color: C.green, marginBottom: '0.5rem' }}>
          Semáforo para hardware en obras de campo
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
          El Kit 3 (Raspberry Pi + biométrico) se instala en la primera obra{' '}
          <span style={{ color: C.cream }}>solo cuando se cumplen dos condiciones:</span>{' '}
          (1) Fase 1 lleva 30 días sin incidencias, y (2) Flor Ramírez aprueba los dashboards por escrito.
          El Kit 2 (oficinas CR) ya habrá estado operando desde la Fase 0 — no es nuevo para el sistema.
        </p>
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
          Reuniones presenciales o remotas con el equipo de CR. Revisamos el avance
          <span style={{ color: C.cream }}> y resolvemos los dolores operativos reales</span> de
          Construcciones Ramírez. Lo que se descubre en las mesas define las automatizaciones
          del mes siguiente. No somos consultores que llegan a presentar — somos el equipo técnico
          de CR mientras dure el proyecto.
        </p>
      </div>

      {/* Principle */}
      <div style={{ padding: '1.25rem 1.5rem', background: C.blue, border: `1px solid ${C.border2}` }}>
        <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
          <span style={{ color: C.orange, fontWeight: 700 }}>Principio rector: </span>
          El hardware va de Ethos a oficinas CR a obras — en ese orden. Los datos de CR entran
          desde la segunda mitad de la Fase 0, no esperamos a la Fase 1.
          Si algo no funciona, lo rehacemos antes de seguir.
          <span style={{ color: C.cream }}> La aprobación de Flor Ramírez es el único semáforo que importa.</span>
        </p>
      </div>
    </SectionWrapper>
  );
}
