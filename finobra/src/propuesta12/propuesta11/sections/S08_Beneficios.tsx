import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import BenefitCard from '../components/BenefitCard';
import type { Benefit } from '../types';
import { C, st } from '../tokens';

const BENEFITS: Benefit[] = [
  {
    num: '01',
    title: 'Control total de compliance',
    body: 'Menor riesgo de multas, cancelaciones de REPSE y observaciones del IMSS. El sistema monitorea en tiempo real.',
  },
  {
    num: '02',
    title: 'Tranquilidad ante auditorías',
    body: 'Expedientes digitales completos, organizados y disponibles en segundos. Sin búsquedas en archiveros.',
  },
  {
    num: '03',
    title: 'Asistencia sin fricción en campo',
    body: 'Biometría + WiFi sensing en obra con respaldo offline. Sin hojas manuales ni errores de captura.',
  },
  {
    num: '04',
    title: 'Decisiones basadas en datos',
    body: 'Dashboards en tiempo real con rentabilidad por obra, costos de nómina y alertas de desviación.',
  },
  {
    num: '05',
    title: 'Menos trabajo administrativo',
    body: 'Automatizaciones diseñadas específicamente para los flujos reales de CR, definidas en mesas de trabajo.',
  },
  {
    num: '06',
    title: 'Nómina clase 1 y 5 ordenada',
    body: 'Cálculo automático con estrategia fiscal integrada desde el inicio. Excedentes y sueldos sin riesgo.',
  },
];

export default function S08_Beneficios() {
  return (
    <SectionWrapper id="beneficios" accent>
      <div style={st.label}>// 08</div>
      <h2 style={st.sectionTitle}>Beneficios<br /><span style={{ color: C.orange }}>Esperados</span></h2>
      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Al completar el proyecto, Construcciones Ramírez contará con un sistema que trabaja de forma
        continua protegiendo el cumplimiento, reduciendo errores y dando información precisa para
        gestionar 3 obras simultáneas.
      </p>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1px', background: C.border,
      }}>
        {BENEFITS.map((b, i) => <BenefitCard key={i} {...b} />)}
      </div>
    </SectionWrapper>
  );
}
