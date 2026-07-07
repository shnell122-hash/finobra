import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

const DOLORES = [
  {
    n: '01',
    title: 'Código Postal del trabajador',
    tag: 'Bloquea el timbrado CFDI 4.0',
    body:
      'Con la Facturación 4.0, el timbrado es imposible sin el código postal vigente de cada ' +
      'trabajador (persona física). Construimos un sistema de investigación que se conecta a APIs, ' +
      'hace scraping y cruza fuentes —padrón y los documentos que el empleado entrega al entrar a ' +
      'cada obra— para determinar el C.P. más actual asociado a su Constancia de Situación Fiscal.',
    items: [
      'Cruce de fuentes: APIs · scraping · padrón · documentos de ingreso a obra',
      'Concatenado con el agente de ingesta (NSS, INE, CSF, comprobante de domicilio)',
      'Resultado: C.P. vigente ligado a la Constancia de Situación Fiscal',
    ],
  },
  {
    n: '02',
    title: 'Cuotas Obrero-Patronales (COP) en tiempo real',
    tag: 'Difíciles de rastrear y determinar',
    body:
      'Al calcular la nómina se generan las cuotas obrero-patronales (COP). Rastrearlas y ' +
      'determinarlas en tiempo real es difícil, y en muchos casos no se tiene ese cálculo cuando ' +
      'se necesita. Damos control en tiempo real de las COP y del pago de cuotas al IMSS, apoyados ' +
      'en el acceso al IMSS, scraping y automatización de procesos.',
    items: [
      'Cálculo de nómina y timbrado ya resueltos con Pakey (no es prioridad rehacerlos)',
      'Foco: visibilidad y determinación de COP en tiempo real',
      'Habilita el pago oportuno de cuotas al IMSS',
    ],
  },
];

export default function SA_Dolores() {
  return (
    <SectionWrapper id="dolores" accent>
      <div style={st.label}>// Dolores del cliente</div>
      <h2 style={st.sectionTitle}>Los dos dolores<br /><span style={{ color: C.orange }}>a resolver</span></h2>

      <p style={{ ...st.body, marginBottom: '2rem' }}>
        En la mesa de trabajo con Construcciones Ramírez se identificaron dos problemas centrales.
        Las Fases 0, 1 y 2 —los primeros seis meses— atacan ambos de forma simultánea, mientras se
        construye el compliance, la nómina y el modelo de ingesta de documentos.
      </p>

      <div style={{ display: 'grid', gap: '1px', background: C.border, border: `1px solid ${C.border}` }}>
        {DOLORES.map((d) => (
          <div key={d.n} style={{ background: C.void, padding: '1.5rem', borderLeft: `3px solid ${C.red}` }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.6rem', color: C.red, letterSpacing: '-0.04em' }}>
                {d.n}
              </span>
              <span style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1.35rem', color: C.cream }}>
                {d.title}
              </span>
              <span style={{
                fontFamily: F.mono, fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.15em',
                textTransform: 'uppercase', color: C.red, border: `1px solid ${C.red}`, padding: '0.2rem 0.55rem',
              }}>
                {d.tag}
              </span>
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7, marginBottom: '1rem', maxWidth: '72ch' }}>
              {d.body}
            </p>
            {d.items.map((it, i) => (
              <div key={i} style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, padding: '0.25rem 0', borderTop: `1px solid ${C.border}` }}>
                <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{it}
              </div>
            ))}
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
