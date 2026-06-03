import React, { useEffect, useRef } from 'react';

// ── Design tokens ────────────────────────────────────────
const C = {
  void:    '#020C1B',
  blue:    '#001F3F',
  mid:     '#0A1628',
  cream:   '#F7F4EF',
  muted:   '#6B7C93',
  orange:  '#FF6B00',
  gold:    '#C9933A',
  green:   '#00FF66',
  border:  '#1A3050',
  border2: '#2A4A70',
} as const;

const F = {
  serif: "'Cormorant Garamond', Georgia, serif",
  title: "'Inter', sans-serif",
  mono:  "'JetBrains Mono', monospace",
} as const;

// ── Shared style primitives ──────────────────────────────
const label: React.CSSProperties = {
  fontFamily: F.mono, fontWeight: 700,
  fontSize: '0.58rem', letterSpacing: '0.25em',
  color: C.orange, textTransform: 'uppercase',
  marginBottom: '0.6rem',
};

const muted: React.CSSProperties = {
  fontFamily: F.mono, fontSize: '0.65rem',
  letterSpacing: '0.15em', color: C.muted,
  textTransform: 'uppercase',
};

const sectionTitle: React.CSSProperties = {
  fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
  fontSize: 'clamp(2rem, 4vw, 3rem)',
  letterSpacing: '-0.02em', lineHeight: 1,
  color: C.cream, marginBottom: '1.25rem',
};

const bodyText: React.CSSProperties = {
  fontFamily: F.mono, fontSize: '0.82rem',
  color: '#8FA3BD', lineHeight: 1.7, maxWidth: '66ch',
};

const card: React.CSSProperties = {
  background: C.mid,
  border: `1px solid ${C.border}`,
  padding: '1.5rem',
};

// ── Nav ──────────────────────────────────────────────────
function Nav() {
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: C.blue,
      borderBottom: `1px solid ${C.border}`,
      padding: '0.6rem 2rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{
        fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '1.1rem', letterSpacing: '-0.06em', color: C.cream,
      }}>
        FIN<span style={{ color: C.orange }}>//</span>OBRA
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <span style={{ ...muted, fontSize: '0.52rem' }}>PROPUESTA CONFIDENCIAL</span>
        <span style={{
          fontFamily: F.mono, fontSize: '0.52rem', fontWeight: 700,
          letterSpacing: '0.15em', color: C.orange,
          border: `1px solid ${C.orange}`, padding: '0.2rem 0.6rem',
          textTransform: 'uppercase',
        }}>JUNIO 2026</span>
      </div>
    </nav>
  );
}

// ── Section wrapper ──────────────────────────────────────
function Section({ id, children, accent = false }: {
  id?: string; children: React.ReactNode; accent?: boolean
}) {
  return (
    <section id={id} style={{
      maxWidth: '900px', margin: '0 auto',
      padding: '4rem 2rem',
      borderBottom: `1px solid ${C.border}`,
      background: accent ? C.mid : 'transparent',
    }}>
      {children}
    </section>
  );
}

// ── Tag chip ─────────────────────────────────────────────
function Tag({ children, color = C.orange }: { children: React.ReactNode; color?: string }) {
  return (
    <span style={{
      fontFamily: F.mono, fontWeight: 700,
      fontSize: '0.58rem', letterSpacing: '0.18em',
      color: C.void, background: color,
      padding: '0.2rem 0.65rem', textTransform: 'uppercase',
      display: 'inline-block',
    }}>
      {children}
    </span>
  );
}

// ── Check list item ──────────────────────────────────────
function CheckItem({ children, muted: dim }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <li style={{
      display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      padding: '0.5rem 0',
      borderBottom: `1px solid ${C.border}`,
      fontFamily: F.mono, fontSize: '0.8rem',
      color: dim ? C.muted : '#8FA3BD',
    }}>
      <span style={{ color: dim ? C.muted : C.green, fontWeight: 700, flexShrink: 0 }}>
        {dim ? '–' : '›'}
      </span>
      <span>{children}</span>
    </li>
  );
}

// ── Phase card ───────────────────────────────────────────
function PhaseCard({
  num, title, subtitle, months, tag, tagColor = C.orange, children, internal,
}: {
  num: string; title: string; subtitle: string; months: string;
  tag?: string; tagColor?: string;
  children: React.ReactNode; internal?: boolean;
}) {
  return (
    <div style={{
      ...card,
      borderLeft: `3px solid ${internal ? C.muted : C.orange}`,
      marginBottom: '1px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <div style={{ ...muted, marginBottom: '0.3rem' }}>{num}</div>
          <div style={{
            fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
            fontSize: '1.5rem', letterSpacing: '-0.02em',
            color: internal ? C.muted : C.cream, lineHeight: 1,
          }}>
            {title}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, marginTop: '0.25rem' }}>
            {subtitle}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
          <Tag color={tagColor}>{tag ?? months}</Tag>
          {internal && (
            <span style={{
              fontFamily: F.mono, fontSize: '0.58rem', letterSpacing: '0.15em',
              color: C.green, border: `1px solid ${C.green}`,
              padding: '0.15rem 0.5rem', textTransform: 'uppercase',
            }}>
              Sin costo para usted
            </span>
          )}
        </div>
      </div>
      <ul style={{ listStyle: 'none' }}>{children}</ul>
    </div>
  );
}

// ── Cost table ───────────────────────────────────────────
const PHASE1_MONTHS = [
  { mes: 'Mes 1', honorarios: 28000, gastos: 4200 },
  { mes: 'Mes 2', honorarios: 30000, gastos: 4200 },
  { mes: 'Mes 3', honorarios: 32000, gastos: 4500 },
  { mes: 'Mes 4', honorarios: 34000, gastos: 4500 },
  { mes: 'Mes 5', honorarios: 36000, gastos: 4500 },
  { mes: 'Mes 6', honorarios: 38000, gastos: 4800 },
];

function fmt(n: number) {
  return '$' + n.toLocaleString('es-MX');
}

function CostTable() {
  const totalH = PHASE1_MONTHS.reduce((a, r) => a + r.honorarios, 0);
  const totalG = PHASE1_MONTHS.reduce((a, r) => a + r.gastos, 0);
  const totalBase = totalH + totalG;
  const totalIVA = totalBase * 1.16;

  const thStyle: React.CSSProperties = {
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.58rem', letterSpacing: '0.2em',
    color: C.orange, textTransform: 'uppercase',
    padding: '0.6rem 1rem',
    textAlign: 'left',
    background: C.blue,
    borderBottom: `1px solid ${C.border}`,
  };

  const tdBase: React.CSSProperties = {
    fontFamily: F.mono, fontSize: '0.8rem',
    padding: '0.65rem 1rem',
    borderBottom: `1px solid ${C.border}`,
    verticalAlign: 'top',
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
        <thead>
          <tr>
            <th style={thStyle}>Mes</th>
            <th style={thStyle}>Honorarios</th>
            <th style={thStyle}>Gastos estimados</th>
            <th style={thStyle}>Subtotal</th>
            <th style={{ ...thStyle, color: C.green }}>Total + IVA (16%)</th>
          </tr>
        </thead>
        <tbody>
          {PHASE1_MONTHS.map((row, i) => {
            const sub = row.honorarios + row.gastos;
            return (
              <tr key={i} style={{ background: i % 2 === 0 ? C.void : C.mid }}>
                <td style={{ ...tdBase, color: C.cream, fontWeight: 700 }}>{row.mes}</td>
                <td style={{ ...tdBase, color: '#8FA3BD' }}>{fmt(row.honorarios)}</td>
                <td style={{ ...tdBase, color: C.muted }}>{fmt(row.gastos)}</td>
                <td style={{ ...tdBase, color: C.cream }}>{fmt(sub)}</td>
                <td style={{ ...tdBase, color: C.green, fontWeight: 700 }}>
                  {fmt(Math.round(sub * 1.16))}
                </td>
              </tr>
            );
          })}
          <tr style={{ background: C.blue, borderTop: `2px solid ${C.border2}` }}>
            <td style={{ ...tdBase, color: C.orange, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.65rem' }}>
              Total Fase 1
            </td>
            <td style={{ ...tdBase, color: C.cream, fontWeight: 700 }}>{fmt(totalH)}</td>
            <td style={{ ...tdBase, color: C.cream, fontWeight: 700 }}>{fmt(totalG)}</td>
            <td style={{ ...tdBase, color: C.cream, fontWeight: 700 }}>{fmt(totalBase)}</td>
            <td style={{
              ...tdBase, color: C.green, fontWeight: 700,
              fontFamily: F.title, fontSize: '1.1rem',
              fontStyle: 'italic', letterSpacing: '-0.02em',
            }}>
              {fmt(Math.round(totalIVA))}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footnote */}
      <div style={{
        ...card, marginTop: '1px',
        background: C.blue,
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem',
      }}>
        <div>
          <div style={{ ...label, marginBottom: '0.5rem' }}>Honorarios incluyen</div>
          <ul style={{ listStyle: 'none' }}>
            {[
              'Desarrollo del sistema',
              'Configuración y parametrización',
              'Soporte técnico continuo',
              'Ajustes y mejoras durante la fase',
            ].map((t, i) => (
              <li key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
                <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{t}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div style={{ ...label, marginBottom: '0.5rem' }}>Gastos incluyen</div>
          <ul style={{ listStyle: 'none' }}>
            {[
              'Servidores y almacenamiento en nube',
              'Acceso a plataformas SAT / IMSS / REPSE',
              'Licencias de software y APIs',
              'Todos los gastos con comprobante fiscal',
            ].map((t, i) => (
              <li key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
                <span style={{ color: C.muted, marginRight: '0.5rem' }}>›</span>{t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ── Benefit card ─────────────────────────────────────────
function Benefit({ num, title, body }: { num: string; title: string; body: string }) {
  return (
    <div style={{ ...card, borderLeft: `3px solid ${C.orange}` }}>
      <div style={{
        fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '1.8rem', letterSpacing: '-0.04em',
        color: C.orange, lineHeight: 1, marginBottom: '0.5rem',
      }}>
        {num}
      </div>
      <div style={{
        fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
        fontSize: '1.1rem', color: C.cream, marginBottom: '0.5rem',
      }}>
        {title}
      </div>
      <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
        {body}
      </p>
    </div>
  );
}

// ── Step ─────────────────────────────────────────────────
function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div style={{
      display: 'flex', gap: '1.25rem', alignItems: 'flex-start',
      padding: '1.25rem 0', borderBottom: `1px solid ${C.border}`,
    }}>
      <div style={{
        fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '2rem', color: C.orange, letterSpacing: '-0.04em',
        lineHeight: 1, minWidth: '2.5rem', flexShrink: 0,
      }}>
        {String(n).padStart(2, '0')}
      </div>
      <div>
        <div style={{
          fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
          fontSize: '1rem', color: C.cream, marginBottom: '0.25rem',
        }}>
          {title}
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
          {body}
        </p>
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────
export default function Propuesta() {
  const pbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const pct = el.scrollTop / (el.scrollHeight - el.clientHeight) * 100;
      if (pbarRef.current) pbarRef.current.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div ref={pbarRef} style={{
        position: 'fixed', top: 0, left: 0,
        height: '2px', width: 0,
        background: C.orange, zIndex: 9999,
        transition: 'width 0.08s linear',
      }} />
      <Nav />

      {/* ── HERO ── */}
      <div style={{
        background: C.blue,
        borderBottom: `1px solid ${C.border}`,
        padding: '5rem 2rem 4rem',
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ ...label, marginBottom: '1rem' }}>
            // Propuesta de servicios · Confidencial
          </div>
          <h1 style={{
            fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
            fontSize: 'clamp(3rem, 8vw, 6rem)',
            letterSpacing: '-0.03em', lineHeight: 0.9,
            color: C.cream, marginBottom: '1.5rem',
          }}>
            Sistema Integral<br />
            <span style={{ color: C.orange }}>FinObra</span>
          </h1>
          <p style={{ ...bodyText, fontSize: '0.9rem', marginBottom: '2.5rem' }}>
            Presentado a: <span style={{ color: C.cream, fontWeight: 700 }}>Flor Ramírez</span>
            <span style={{ color: C.border2, margin: '0 0.75rem' }}>·</span>
            Por: <span style={{ color: C.cream, fontWeight: 700 }}>Ethos</span>
            <span style={{ color: C.border2, margin: '0 0.75rem' }}>·</span>
            Junio 2026
          </p>

          {/* Summary metrics */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1px', background: C.border,
            border: `1px solid ${C.border}`,
          }}>
            {[
              { val: '2 Fases', lab: 'antes de hardware' },
              { val: '6 Meses', lab: 'Fase 1 completa' },
              { val: '≤ 300', lab: 'empleados cubiertos' },
              { val: '100%', lab: 'compliance laboral' },
              { val: '$0', lab: 'Fase 0 para usted' },
            ].map((m, i) => (
              <div key={i} style={{ background: C.void, padding: '1.25rem 1.5rem' }}>
                <div style={{
                  fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
                  fontSize: '1.7rem', letterSpacing: '-0.04em',
                  color: C.green, lineHeight: 1,
                }}>
                  {m.val}
                </div>
                <div style={{ fontFamily: F.mono, fontSize: '0.58rem', letterSpacing: '0.15em', color: C.muted, textTransform: 'uppercase', marginTop: '0.3rem' }}>
                  {m.lab}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 01 RESUMEN EJECUTIVO ── */}
      <Section id="resumen">
        <div style={label}>// 01</div>
        <h2 style={sectionTitle}>Resumen<br /><span style={{ color: C.orange }}>Ejecutivo</span></h2>
        <p style={{ ...bodyText, marginBottom: '1.25rem' }}>
          FinObra es una plataforma digital diseñada específicamente para empresas constructoras.
          Le permitirá tener control total sobre el cumplimiento laboral y fiscal (IMSS, SAT, SIROC, REPSE),
          asistencia de su personal, nómina y rentabilidad de sus obras — desde un solo sistema, accesible
          en cualquier momento y desde cualquier dispositivo.
        </p>
        <p style={{ ...bodyText, marginBottom: '1.25rem' }}>
          El proyecto se desarrollará de manera <span style={{ color: C.cream, fontWeight: 700 }}>cuidadosa y progresiva</span>.
          Primero probaremos y perfeccionaremos todo el sistema en nuestras propias instalaciones. Solo cuando
          todo esté funcionando de forma estable y verificada comenzaremos a trabajar con su información.
        </p>
        <p style={{ ...bodyText }}>
          No instalaremos hardware en sus obras hasta que usted haya revisado el sistema, aprobado los
          dashboards y esté conforme con los resultados. La calidad del sistema es más importante que
          la velocidad de entrega.
        </p>
      </Section>

      {/* ── 02 SITUACIÓN ACTUAL ── */}
      <Section id="situacion" accent>
        <div style={label}>// 02</div>
        <h2 style={sectionTitle}>Situación<br /><span style={{ color: C.orange }}>Actual</span></h2>
        <p style={{ ...bodyText, marginBottom: '1.5rem' }}>
          Usted opera con 2 a 3 obras simultáneas y hasta 300 empleados, con una estructura fiscal
          activa que incluye sueldos y excedentes. Sus principales retos operativos son:
        </p>
        <ul style={{ listStyle: 'none' }}>
          {[
            'Seguimiento manual del compliance laboral y fiscal, que exige tiempo y atención constante para evitar sanciones',
            'Expedientes de empleados en papel o en sistemas dispersos, difíciles de consultar en una auditoría',
            'Sin visibilidad en tiempo real sobre la asistencia, los costos y la rentabilidad de cada obra',
            'Procesos administrativos repetitivos que consumen tiempo valioso de su equipo',
            'Riesgo permanente de incumplimiento ante las obligaciones de IMSS, SAT, REPSE y SIROC',
          ].map((t, i) => <CheckItem key={i}>{t}</CheckItem>)}
        </ul>
      </Section>

      {/* ── 03 OBJETIVO ── */}
      <Section id="objetivo">
        <div style={label}>// 03</div>
        <h2 style={sectionTitle}>Objetivo del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>
        <p style={{ ...bodyText, marginBottom: '1.5rem' }}>
          Implementar un sistema digital completo que centralice y automatice la operación de sus obras,
          eliminando el riesgo de incumplimiento y dándole información precisa para tomar mejores decisiones.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1px', background: C.border, border: `1px solid ${C.border}` }}>
          {[
            { t: 'Compliance automático', b: 'IMSS · SAT · SIROC · REPSE · SATIC con alertas en tiempo real' },
            { t: 'Expedientes digitales', b: 'Acceso inmediato con retención mínima de 5 años' },
            { t: 'Control de asistencia', b: 'Biometría en obra con respaldo offline' },
            { t: 'Nómina digital', b: 'Cálculo automático con estrategia fiscal integrada' },
            { t: 'Dashboards por obra', b: 'Rentabilidad y KPIs en tiempo real desde cualquier dispositivo' },
            { t: 'Alertas inteligentes', b: 'Notificaciones automáticas ante riesgos de incumplimiento' },
          ].map((m, i) => (
            <div key={i} style={{ background: C.mid, padding: '1.25rem' }}>
              <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
                {m.t}
              </div>
              <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, lineHeight: 1.5 }}>{m.b}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 04 ALCANCE ── */}
      <Section id="alcance" accent>
        <div style={label}>// 04</div>
        <h2 style={sectionTitle}>Alcance del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: C.border, border: `1px solid ${C.border}` }}>
          <div style={{ background: C.mid, padding: '1.5rem' }}>
            <div style={{ ...label, color: C.green, marginBottom: '0.75rem' }}>Incluido</div>
            <ul style={{ listStyle: 'none' }}>
              {[
                'Digitalización y gestión de expedientes de todos sus empleados',
                'Sistema de compliance IMSS / SAT / SIROC / REPSE / SATIC',
                'Prima de riesgo y seguimiento de cierres de obra',
                'Control de asistencia con biometría (hardware al momento de instalación)',
                'Dashboard de rentabilidad por obra',
                'Nómina digital clase 5 con cálculo automático',
                'Automatizaciones de tareas administrativas',
                'Capacitación de su equipo en el sistema',
                'Soporte técnico durante todo el proyecto',
              ].map((t, i) => <CheckItem key={i}>{t}</CheckItem>)}
            </ul>
          </div>
          <div style={{ background: C.void, padding: '1.5rem' }}>
            <div style={{ ...label, color: C.muted, marginBottom: '0.75rem' }}>No incluido en esta etapa</div>
            <ul style={{ listStyle: 'none' }}>
              {[
                'Integración con sistemas externos de terceros no mencionados en esta propuesta',
                'Cambios de alcance no acordados durante el proyecto',
              ].map((t, i) => <CheckItem key={i} muted>{t}</CheckItem>)}
            </ul>
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: C.mid, border: `1px solid ${C.border2}` }}>
              <div style={{ ...label, color: C.orange, marginBottom: '0.5rem' }}>Nota importante</div>
              <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
                Cualquier ajuste al alcance se acordará previamente y se reflejará en una adenda al contrato.
                El alcance de esta propuesta está diseñado específicamente para sus 2–3 obras actuales.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ── 05 METODOLOGÍA ── */}
      <Section id="metodologia">
        <div style={label}>// 05</div>
        <h2 style={sectionTitle}>Metodología y<br /><span style={{ color: C.orange }}>Ritmo de Trabajo</span></h2>
        <p style={{ ...bodyText, marginBottom: '2rem' }}>
          Trabajamos de forma progresiva y controlada. Avanzamos a la siguiente etapa solo cuando
          la anterior está probada y aprobada. El objetivo es que usted siempre tenga claridad
          sobre lo que está instalado, funcionando y validado.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1px', background: C.border, border: `1px solid ${C.border}`, marginBottom: '2rem' }}>
          {[
            { icon: '01', t: 'Primero, probamos internamente', b: 'Todo el sistema se valida en nuestras instalaciones con datos propios antes de tocar su información.' },
            { icon: '02', t: 'Después, trabajamos con su información', b: 'Solo cuando el sistema está estable, comenzamos a integrarlo con sus datos — sin hardware en sus obras todavía.' },
            { icon: '03', t: 'Finalmente, instalamos en obra', b: 'El hardware se instala en su obra solo cuando usted ha aprobado el sistema y está conforme con los resultados.' },
          ].map((m, i) => (
            <div key={i} style={{ background: C.mid, padding: '1.5rem', borderLeft: `3px solid ${C.orange}` }}>
              <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.5rem', color: C.orange, marginBottom: '0.5rem', letterSpacing: '-0.04em' }}>
                {m.icon}
              </div>
              <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream, marginBottom: '0.4rem' }}>
                {m.t}
              </div>
              <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, lineHeight: 1.6 }}>{m.b}</p>
            </div>
          ))}
        </div>
        <div style={{ padding: '1.25rem 1.5rem', background: C.blue, border: `1px solid ${C.border2}` }}>
          <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
            <span style={{ color: C.orange, fontWeight: 700 }}>Principio rector: </span>
            Priorizamos la calidad sobre la velocidad. No avanzamos a la siguiente etapa hasta que
            la anterior esté funcionando correctamente y usted esté satisfecha con los resultados.
          </p>
        </div>
      </Section>

      {/* ── 06 FASES ── */}
      <Section id="fases" accent>
        <div style={label}>// 06</div>
        <h2 style={sectionTitle}>Fases del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>

        <PhaseCard
          num="Fase 0"
          title="Validación Interna"
          subtitle="Instalaciones de Ethos · Sin costo para Flor"
          months="Meses 1–2"
          tagColor={C.muted}
          tag="Interna"
          internal
        >
          <CheckItem>Instalamos nuestro propio hardware (Raspberry Pi + lectores biométricos) en las oficinas de Ethos</CheckItem>
          <CheckItem>Usamos nuestra propia nómina para probar y validar todos los flujos del sistema</CheckItem>
          <CheckItem>Probamos compliance completo: IMSS, SAT, SIROC, REPSE, SATIC</CheckItem>
          <CheckItem>Validamos base de datos, sincronización, control de asistencia y biometría</CheckItem>
          <CheckItem>Probamos dashboards, reportes y automatizaciones administrativas</CheckItem>
          <CheckItem>Solo avanzamos a la Fase 1 cuando todo esté funcionando de forma estable</CheckItem>
        </PhaseCard>

        <div style={{ height: '1px', background: C.border, margin: '0' }} />

        <PhaseCard
          num="Fase 1"
          title="Integración con su Información"
          subtitle="Sin instalación de hardware en sus instalaciones"
          months="Meses 3–8"
          tag="6 meses"
        >
          <CheckItem>Comenzamos a trabajar con sus datos y empleados de prueba — sin tocar sus instalaciones físicas</CheckItem>
          <CheckItem>Registramos empleados de su nómina clase 5 en el sistema</CheckItem>
          <CheckItem>Configuramos el sistema con la estructura real de sus obras y empresa</CheckItem>
          <CheckItem>Probamos flujos completos de compliance con su información: SATIC, SIROC, REPSE, IMSS, SAT</CheckItem>
          <CheckItem>Usted revisa y aprueba los dashboards y reportes en cada etapa</CheckItem>
          <CheckItem>Realizamos los ajustes necesarios hasta que el sistema funcione exactamente como usted lo necesita</CheckItem>
          <CheckItem>Solo cuando usted apruebe los dashboards y el compliance esté estable, evaluamos la instalación del hardware</CheckItem>
        </PhaseCard>

        <div style={{ height: '1px', background: C.border, margin: '0' }} />

        <PhaseCard
          num="Fase 2"
          title="Instalación en Primera Obra"
          subtitle="Condicionada a su aprobación de la Fase 1"
          months="Mes 9+"
          tag="A acordar"
          tagColor={C.gold}
        >
          <CheckItem>Instalación física del hardware biométrico en su primera obra</CheckItem>
          <CheckItem>Capacitación del personal de obra en el uso del sistema</CheckItem>
          <CheckItem>Puesta en marcha del sistema completo en condiciones reales</CheckItem>
          <CheckItem>Monitoreo cercano y ajustes durante las primeras semanas</CheckItem>
          <CheckItem muted>El costo de hardware e instalación de la Fase 2 se cotizará de forma independiente cuando lleguemos a esta etapa</CheckItem>
        </PhaseCard>
      </Section>

      {/* ── 07 INVERSIONES ── */}
      <Section id="inversiones">
        <div style={label}>// 07</div>
        <h2 style={sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

        {/* Fase 0 banner */}
        <div style={{ ...card, background: C.blue, borderLeft: `3px solid ${C.green}`, marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ ...muted, marginBottom: '0.25rem' }}>Fase 0 — Validación Interna</div>
              <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1.1rem', color: C.cream }}>
                Esta fase la realizamos en nuestras instalaciones. Sin costo para usted.
              </div>
            </div>
            <div style={{
              fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
              fontSize: '2rem', letterSpacing: '-0.04em', color: C.green,
            }}>
              $0 MXN
            </div>
          </div>
        </div>

        <div style={{ ...label, color: C.cream, marginBottom: '1rem' }}>
          Fase 1 — Inversión mensual detallada
        </div>

        <CostTable />

        {/* Notas */}
        <div style={{ ...card, background: C.mid, marginTop: '1px', borderLeft: `3px solid ${C.border2}` }}>
          <div style={{ ...label, marginBottom: '0.75rem' }}>Condiciones de pago</div>
          <ul style={{ listStyle: 'none' }}>
            {[
              'Honorarios: pago mensual, factura emitida al inicio de cada mes',
              'Gastos: cobrados al costo real con comprobante fiscal incluido',
              'Todos los precios expresados en MXN',
              'IVA del 16% aplicable sobre honorarios y gastos',
              'Fase 2: cotización independiente una vez aprobada la Fase 1',
            ].map((t, i) => (
              <li key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, padding: '0.35rem 0', borderBottom: `1px solid ${C.border}` }}>
                <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{t}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ── 08 BENEFICIOS ── */}
      <Section id="beneficios" accent>
        <div style={label}>// 08</div>
        <h2 style={sectionTitle}>Beneficios<br /><span style={{ color: C.orange }}>Esperados</span></h2>
        <p style={{ ...bodyText, marginBottom: '2rem' }}>
          Al finalizar el proyecto, su empresa contará con un sistema que trabaja de manera continua
          para proteger su cumplimiento, reducir errores y darle información precisa para tomar mejores decisiones.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1px', background: C.border }}>
          <Benefit
            num="01"
            title="Control total de compliance"
            body="Menor riesgo de multas, cancelaciones de REPSE y observaciones del IMSS. El sistema monitorea sus obligaciones en tiempo real."
          />
          <Benefit
            num="02"
            title="Tranquilidad ante auditorías"
            body="Expedientes digitales completos, organizados y disponibles en segundos. Sin búsquedas en archiveros ni documentos extraviados."
          />
          <Benefit
            num="03"
            title="Asistencia precisa y sin fricción"
            body="Registro biométrico en obra con respaldo offline. Sin hojas de asistencia manuales ni errores de captura."
          />
          <Benefit
            num="04"
            title="Decisiones basadas en datos"
            body="Dashboards en tiempo real con rentabilidad por obra, costos de nómina y alertas de desviaciones."
          />
          <Benefit
            num="05"
            title="Menos trabajo administrativo"
            body="Automatización de tareas repetitivas. Su equipo invierte tiempo en lo que realmente importa."
          />
          <Benefit
            num="06"
            title="Nómina digital y ordenada"
            body="Cálculo automático de nómina clase 5, con su estrategia fiscal integrada desde el inicio."
          />
        </div>
      </Section>

      {/* ── 09 PRÓXIMOS PASOS ── */}
      <Section id="pasos">
        <div style={label}>// 09</div>
        <h2 style={sectionTitle}>Próximos<br /><span style={{ color: C.orange }}>Pasos</span></h2>
        <Step n={1} title="Revisión de esta propuesta" body="Tome el tiempo que necesite para revisar cada sección. Estamos disponibles para resolver cualquier duda." />
        <Step n={2} title="Reunión de aclaración" body="Una reunión para revisar juntos la propuesta, ajustar detalles y asegurarnos de que el alcance refleja exactamente sus necesidades." />
        <Step n={3} title="Firma del contrato de servicios" body="Contrato claro que define el alcance, los entregables, las condiciones de pago y la propiedad del sistema." />
        <Step n={4} title="Inicio de la Fase 0" body="Comenzamos la validación interna en nuestras instalaciones. Usted no necesita hacer nada en esta etapa." />
        <Step n={5} title="Inicio de la Fase 1 con su información" body="Una vez validado el sistema internamente, le informamos y comenzamos a integrarlo con sus datos." />

        {/* CTA */}
        <div style={{
          marginTop: '3rem',
          padding: '2.5rem',
          background: C.orange,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '1.5rem',
        }}>
          <div>
            <div style={{
              fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
              fontSize: '1.5rem', color: C.void, lineHeight: 1, marginBottom: '0.4rem',
            }}>
              ¿Alguna duda sobre la propuesta?
            </div>
            <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.void, opacity: 0.8 }}>
              Estamos disponibles para una llamada o reunión en el momento que usted prefiera.
            </p>
          </div>
          <div style={{
            fontFamily: F.mono, fontWeight: 700,
            fontSize: '0.72rem', letterSpacing: '0.15em',
            color: C.void, textTransform: 'uppercase',
            border: `2px solid ${C.void}`,
            padding: '0.75rem 1.5rem',
          }}>
            Ethos · Junio 2026
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer style={{
        borderTop: `1px solid ${C.border}`,
        padding: '2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '1rem',
      }}>
        <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '0.9rem', letterSpacing: '-0.05em', color: C.cream }}>
          FIN<span style={{ color: C.orange }}>//</span>OBRA
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.58rem', letterSpacing: '0.15em', color: C.muted, textTransform: 'uppercase' }}>
          Documento confidencial · Propuesta para Flor Ramírez · Junio 2026 · Ethos
        </p>
      </footer>
    </>
  );
}
