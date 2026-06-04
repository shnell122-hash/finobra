import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

export default function S05_Metodologia() {
  return (
    <SectionWrapper id="metodologia">
      <div style={st.label}>// 05</div>
      <h2 style={st.sectionTitle}>Metodología y<br /><span style={{ color: C.orange }}>Forma de Trabajo</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        No hay prisa. El objetivo de las primeras fases es construir y validar todo el sistema en
        nuestras instalaciones antes de que un solo dato real de CR entre al sistema.
        Llegamos a la primera obra{' '}
        <span style={{ color: C.cream }}>cuando todo funciona</span> — no cuando el calendario lo pide.
      </p>
      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Las mesas de trabajo mensuales son el mecanismo de ajuste continuo. Lo que se descubra en
        cada mesa define lo que se construye el mes siguiente. Si algo necesita más tiempo, lo toma.
      </p>

      {/* Progress steps */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1px', background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '2rem',
      }}>
        {[
          { num: '01', loc: 'Ethos — interno', t: 'Construir sin riesgo', b: 'Servidor, hardware, IMSS/SAT/SIROC/REPSE/RuView — todo probado aquí. Ni un dato de CR hasta que esté listo.' },
          { num: '02', loc: 'CR Oficinas', t: 'Datos reales, sin campo', b: 'Primer contacto con datos de CR. Solo nómina clase 1 en oficinas. Sin obras todavía.' },
          { num: '03', loc: 'Primera Obra', t: 'Campo real — cuando CR aprueba', b: 'Solo cuando Flor firma que el sistema está listo. No antes.' },
          { num: '04', loc: 'Segunda Obra', t: 'Multi-obra', b: 'El sistema ya tiene experiencia de campo. Expandimos con confianza.' },
          { num: '05', loc: 'Tercera Obra', t: 'Plataforma completa', b: '3 obras activas. CR toma el control total del sistema.' },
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
          Primero lo probamos en Ethos. Luego en oficinas de CR. Solo después en obra.
          Si algo no funciona como esperábamos, lo rehacemos — no lo saltamos.
          <span style={{ color: C.cream }}> La aprobación de Flor Ramírez es el único semáforo que importa.</span>
        </p>
      </div>
    </SectionWrapper>
  );
}
