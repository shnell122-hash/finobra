import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CheckList from '../components/CheckList';
import { C, F, st } from '../tokens';

export default function S04_Alcance() {
  return (
    <SectionWrapper id="alcance" accent>
      <div style={st.label}>// 04</div>
      <h2 style={st.sectionTitle}>Alcance del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px',
        background: C.border, border: `1px solid ${C.border}`,
      }}>
        {/* Included */}
        <div style={{ background: C.mid, padding: '1.5rem' }}>
          <div style={{ ...st.label, color: C.green, marginBottom: '0.75rem' }}>Incluido</div>
          <CheckList items={[
            { text: 'Digitalización y gestión de expedientes de todos los empleados de CR' },
            { text: 'Sistema de compliance: IMSS, SAT, SIROC, REPSE, SATIC' },
            { text: 'Prima de riesgo y seguimiento automático de cierres de obra' },
            { text: 'Biometría en campo (reconocimiento facial + huella) con respaldo offline' },
            { text: 'WiFi sensing: detección de presencia en área de obra' },
            { text: 'Nómina clase 1 (administrativa) y clase 5 (obra)' },
            { text: 'Dashboard de rentabilidad por obra, actualizado en tiempo real' },
            { text: 'Inteligencia espacial WiFi: presencia, signos vitales y posicionamiento sin cámaras (RuView)' },
            { text: 'Automatizaciones del negocio definidas en mesas de trabajo con CR' },
            { text: 'Capacitación del equipo de CR en el sistema' },
            { text: 'Soporte técnico durante todo el proyecto' },
            { text: '1–2 mesas de trabajo mensuales para resolver dolores operativos de CR' },
          ]} />
        </div>

        {/* Excluded */}
        <div style={{ background: C.void, padding: '1.5rem' }}>
          <div style={{ ...st.label, color: C.muted, marginBottom: '0.75rem' }}>No incluido en esta propuesta</div>
          <CheckList items={[
            { text: 'Integración con sistemas externos de terceros no mencionados aquí', dim: true },
            { text: 'Cambios de alcance no acordados previamente en mesa de trabajo', dim: true },
            { text: 'Hardware más allá de los kits de cada fase (cotización independiente)', dim: true },
          ]} />

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: C.mid, border: `1px solid ${C.border2}` }}>
            <div style={{ ...st.label, marginBottom: '0.5rem' }}>Flexibilidad de alcance</div>
            <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
              Cualquier ajuste de alcance se discute en las mesas de trabajo quincenales y se
              documenta en una adenda. El alcance de esta propuesta está diseñado para las
              2–3 obras actuales de Construcciones Ramírez.
            </p>
          </div>
        </div>
      </div>

      {/* RuView tech block */}
      <div style={{
        marginTop: '2rem',
        border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.gold}`,
        background: 'rgba(201,147,58,0.04)',
      }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ ...st.label, color: C.gold, marginBottom: '0.25rem' }}>Capa de inteligencia espacial</div>
              <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1.1rem', color: C.cream }}>
                RuView <span style={{ color: C.muted, fontStyle: 'normal', fontSize: '0.8rem' }}>— WiFi sensing, sin cámaras</span>
              </div>
            </div>
            <div style={{
              fontFamily: F.mono, fontSize: '0.58rem', fontWeight: 700,
              letterSpacing: '0.15em', textTransform: 'uppercase',
              color: C.void, background: C.gold,
              padding: '0.2rem 0.65rem', whiteSpace: 'nowrap',
            }}>
              WiFi · Spatial AI
            </div>
          </div>
          <p style={{ fontFamily: F.mono, fontSize: '0.73rem', color: '#8FA3BD', lineHeight: 1.6, marginTop: '0.75rem' }}>
            RuView convierte las señales WiFi existentes en inteligencia espacial en tiempo real —
            sin instalar una sola cámara. El sistema lee las perturbaciones de la señal para detectar
            presencia, posición y signos vitales de los trabajadores en obra.
          </p>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1px', background: C.border,
        }}>
          {[
            { t: 'Presencia en tiempo real', b: 'Sabe cuántos trabajadores hay en cada zona de obra en todo momento, sin credenciales ni acción del usuario.' },
            { t: 'Signos vitales', b: 'Monitoreo de frecuencia cardiaca y respiración a distancia — detecta fatiga extrema o emergencias sin contacto.' },
            { t: 'Inteligencia espacial', b: 'Mapa de calor de la obra: dónde están, cuánto tiempo llevan y cómo se mueven los trabajadores.' },
            { t: 'Sin cámaras', b: 'Sin video, sin grabación, sin conflictos de privacidad. Solo señal WiFi que ya existe en la infraestructura.' },
          ].map((item, i) => (
            <div key={i} style={{ background: C.mid, padding: '1rem 1.25rem' }}>
              <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.68rem', color: C.gold, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.35rem' }}>
                {item.t}
              </div>
              <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: '#8FA3BD', lineHeight: 1.6 }}>{item.b}</p>
            </div>
          ))}
        </div>
        <div style={{ padding: '0.75rem 1.25rem' }}>
          <p style={{ fontFamily: F.mono, fontSize: '0.65rem', color: C.muted, lineHeight: 1.6 }}>
            El módulo WiFi sensing de los kits FinObra opera sobre RuView.
            Se activa desde Fase 0 (pruebas en Ethos) y escala con cada nueva obra.
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}
