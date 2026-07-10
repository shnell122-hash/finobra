import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import { C, F, st } from '../tokens';

interface Grupo {
  titulo: string;
  items: string[];
}

const GRUPOS: Grupo[] = [
  {
    titulo: 'Documentos de la empresa',
    items: [
      'Constancia de Situación Fiscal (RFC) de Construcciones Ramírez',
      'Acta constitutiva y poder del representante legal',
      'Comprobante de domicilio (no mayor a 3 meses)',
    ],
  },
  {
    titulo: 'Nómina y estructura fiscal',
    items: [
      'Estructura de nómina clase 1 y estrategia fiscal vigente',
      'Designar un contacto operativo del proyecto dentro de CR',
    ],
  },
  {
    titulo: 'Documentos por trabajador (ingesta · C.P. · timbrado)',
    items: [
      'Número de Seguridad Social (NSS)',
      'INE',
      'Constancia de Situación Fiscal',
      'Comprobante de domicilio',
    ],
  },
  {
    titulo: 'Datos para el contrato',
    items: [
      'Domicilio fiscal y jurisdicción (Estado / ciudad)',
      'Correos para notificaciones',
      'Fecha de inicio y día de pago mensual',
    ],
  },
];

export default function SC_PendientesCR() {
  return (
    <SectionWrapper id="pendientes-cr" accent>
      <div style={{ ...st.label, color: C.gold }}>// Pendientes del cliente</div>
      <h2 style={st.sectionTitle}>Lo que necesitamos de<br /><span style={{ color: C.gold }}>Construcciones Ramírez</span></h2>

      <p style={{ ...st.body, marginBottom: '2rem' }}>
        Para arrancar la Fase 0 y completar el contrato, necesitamos estos documentos y datos.
        Los documentos podrán cargarse de forma segura desde la plataforma cuando la carga esté habilitada.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1px', background: C.border, border: `1px solid ${C.border}` }}>
        {GRUPOS.map((g) => (
          <div key={g.titulo} style={{ background: C.void, padding: '1.25rem', borderLeft: `3px solid ${C.gold}` }}>
            <div style={{ ...st.label, color: C.gold, marginBottom: '0.75rem' }}>{g.titulo}</div>
            {g.items.map((it) => (
              <div key={it} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', padding: '0.3rem 0', borderTop: `1px solid ${C.border}` }}>
                <span style={{
                  width: '14px', height: '14px', flexShrink: 0, marginTop: '0.15rem',
                  border: `1.5px solid ${C.gold}`, display: 'inline-block',
                }} aria-hidden="true" />
                <span style={{ fontFamily: F.mono, fontSize: '0.74rem', color: '#8FA3BD', lineHeight: 1.55 }}>{it}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, lineHeight: 1.6, marginTop: '1rem' }}>
        Los datos personales de los trabajadores (incluidos los biométricos) se tratan como datos sensibles
        conforme a la LFPDPPP — ver el contrato para el detalle de protección y transmisión de datos.
      </p>
    </SectionWrapper>
  );
}
