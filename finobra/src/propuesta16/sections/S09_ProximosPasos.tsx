import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import StepItem from '../components/StepItem';
import type { NextStep } from '../types';
import { C, F, st } from '../tokens';

const STEPS: NextStep[] = [
  {
    n: 1,
    title: 'Revisión de esta propuesta',
    body: 'Tome el tiempo que necesite. Estamos disponibles para resolver cualquier duda o ajustar lo que no refleje bien la realidad de CR.',
  },
  {
    n: 2,
    title: 'Mesa de trabajo inicial',
    body: 'Reunión para revisar la propuesta juntos, afinar el alcance y definir los primeros requerimientos. Esta mesa marca el inicio real del proyecto.',
  },
  {
    n: 3,
    title: 'Firma del contrato',
    body: 'Contrato claro: alcance, entregables, condiciones de pago mes a mes, propiedad del sistema y proceso de aprobación en cada fase.',
  },
  {
    n: 4,
    title: 'Adquisición del primer kit (CR)',
    body: 'Construcciones Ramírez adquiere el primer kit biométrico + WiFi sensing. Ethos acompaña la selección y compra del equipo.',
  },
  {
    n: 5,
    title: 'Inicio de la Fase 0',
    body: 'Comenzamos la validación interna en Ethos. CR no necesita hacer nada más que las mesas de trabajo quincenales.',
  },
];

export default function S09_ProximosPasos() {
  return (
    <SectionWrapper id="pasos">
      <div style={st.label}>// 09</div>
      <h2 style={st.sectionTitle}>Próximos<br /><span style={{ color: C.orange }}>Pasos</span></h2>

      {STEPS.map(s => <StepItem key={s.n} {...s} />)}

      {/* CTA */}
      <div style={{
        marginTop: '3rem',
        padding: '2.5rem',
        background: C.orange,
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem',
      }}>
        <div>
          <div style={{
            fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
            fontSize: '1.5rem', color: C.void, lineHeight: 1, marginBottom: '0.4rem',
          }}>
            ¿Alguna duda o ajuste a la propuesta?
          </div>
          <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.void, opacity: 0.8 }}>
            Disponibles para una llamada o reunión cuando prefiera. Nada aquí está grabado en piedra.
          </p>
        </div>
        <div style={{
          fontFamily: F.mono, fontWeight: 700,
          fontSize: '0.72rem', letterSpacing: '0.15em',
          color: C.void, textTransform: 'uppercase',
          border: `2px solid ${C.void}`,
          padding: '0.75rem 1.5rem',
        }}>
          Ethos · Julio 2026
        </div>
      </div>
    </SectionWrapper>
  );
}
