import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CheckList from '../components/CheckList';
import { C, st } from '../tokens';

export default function S02_Situacion() {
  return (
    <SectionWrapper id="situacion" accent>
      <div style={st.label}>// 02</div>
      <h2 style={st.sectionTitle}>Situación<br /><span style={{ color: C.orange }}>Actual</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        Construcciones Ramírez opera con 2–3 obras simultáneas y hasta 300 empleados, con una
        estructura fiscal activa que incluye sueldos y excedentes. Los principales retos operativos
        que el sistema busca resolver son:
      </p>

      <CheckList items={[
        { text: 'Seguimiento manual del compliance laboral y fiscal: IMSS, SAT, SIROC, REPSE, SATIC — requiere atención constante para evitar sanciones' },
        { text: 'Expedientes de empleados dispersos o en papel, difíciles de consultar en auditorías' },
        { text: 'Sin visibilidad en tiempo real sobre asistencia, costos reales y rentabilidad de cada obra' },
        { text: 'Nómina clase 5 de obra compleja: cálculos manuales con riesgo de error y exposición fiscal' },
        { text: 'Procesos administrativos repetitivos que consumen tiempo del equipo de CR' },
        { text: 'Riesgo permanente de incumplimiento ante IMSS, SAT, REPSE y SIROC' },
        { text: 'Sin herramientas para gestionar simultáneamente 3 obras desde un solo punto' },
      ]} />
    </SectionWrapper>
  );
}
