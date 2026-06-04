import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S05_Metodologia() {
  return (
    <SectionWrapper id="metodologia">
      <div style={st.label}>// 05</div>
      <h2 style={st.sectionTitle}>Metodología y<br /><span style={{ color: C.orange }}>Forma de Trabajo</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        No hay prisa. Avanzamos en tres capas de riesgo creciente: primero probamos todo con
        la nómina interna de Ethos, luego con los datos de CR desde el servidor (sin instalar nada físico),
        y{' '}
        <span style={{ color: C.cream }}>solo instalamos hardware en obra cuando Flor aprueba</span>{' '}
        que el sistema está listo — no antes.
      </p>
      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Las mesas de trabajo mensuales son el mecanismo de ajuste. Lo que se descubre en cada mesa
        define lo que se construye el mes siguiente. Si algo necesita más tiempo, lo toma.
      </p>

      {/* Progress steps */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '1.5rem',
      }}>
        {[
          {
            num: '01', loc: 'Fase 0 — Ethos interno', t: 'Desarrollo activo',
            b: 'Servidor, hardware, IMSS/SAT/SIROC/REPSE/RuView — todo construido y probado con la nómina de Ethos. Cero datos de CR.',
            accent: C.orange,
          },
          {
            num: '02', loc: 'Fase 1 — Solo software', t: 'Datos CR · Sin hardware',
            b: 'Compliance, timbrado y dashboards con datos reales de CR — todo desde el servidor. Sin Raspberry Pi ni biométrico en sus oficinas.',
            accent: C.orange,
          },
          {
            num: '03', loc: 'Primera Obra — Tras aprobación', t: 'Hardware cuando Flor aprueba',
            b: 'Solo después de que Flor firma: Fase 1 estable + dashboards aprobados. Entonces instalamos el primer kit de campo.',
            accent: C.green,
          },
          {
            num: '04', loc: 'Segunda Obra', t: 'Multi-obra',
            b: 'El sistema tiene experiencia de campo. Expandimos con confianza.',
            accent: C.orange,
          },
          {
            num: '05', loc: 'Tercera Obra', t: 'Plataforma completa',
            b: '3 obras activas. CR toma el control total del sistema.',
            accent: C.gold,
          },
        ].map((m, i) => (
          <div key={i} style={{ background: C.mid, padding: '1.5rem', borderLeft: `3px solid ${m.accent}` }}>
            <div style={{ fontFamily: F.mono, fontSize: '0.6rem', color: C.muted, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              {m.loc}
            </div>
            <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.5rem', color: m.accent, marginBottom: '0.4rem', letterSpacing: '-0.04em', lineHeight: 1 }}>
              {m.num}
            </div>
            <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
              {m.t}
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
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
          Semáforo para instalar hardware en obra
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
          El primer Raspberry Pi y kit biométrico se instalan en obra{' '}
          <span style={{ color: C.cream }}>únicamente cuando se cumplan dos condiciones:</span>{' '}
          (1) la Fase 1 lleva 30 días corriendo sin incidencias, y
          (2) Flor Ramírez aprueba los dashboards por escrito.
          Si alguna de las dos no está, no avanzamos — sin excepción.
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
          Primero probamos con la nómina de Ethos. Luego con datos de CR desde el servidor. Solo después instalamos en obra.
          Si algo no funciona como esperábamos, lo rehacemos — no lo saltamos.
          <span style={{ color: C.cream }}> La aprobación de Flor Ramírez es el único semáforo que importa.</span>
        </p>
      </div>
    </SectionWrapper>
  );
}
