import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// ── BIOMETRIC SCANNER SVG ─────────────────────────────────────
function BiometricScanner() {
  return (
    <svg viewBox="0 0 120 100" style={{ width: '100%', maxWidth: 120, overflow: 'visible' }}>
      <defs>
        <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00FF66" stopOpacity="0" />
          <stop offset="50%" stopColor="#00FF66" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#00FF66" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Fingerprint circles */}
      {[28, 22, 16, 10, 5].map((r, i) => (
        <circle key={i} cx="60" cy="48" r={r} stroke="#2A4A70" strokeWidth="1.5" fill="none" />
      ))}
      {/* Corner markers */}
      <path d="M10 20 L10 10 L20 10" stroke="#00FF66" strokeWidth="2" fill="none" />
      <path d="M100 20 L100 10 L90 10" stroke="#00FF66" strokeWidth="2" fill="none" />
      <path d="M10 76 L10 86 L20 86" stroke="#00FF66" strokeWidth="2" fill="none" />
      <path d="M100 76 L100 86 L90 86" stroke="#00FF66" strokeWidth="2" fill="none" />
      {/* Scan line */}
      <rect x="10" y="0" width="100" height="8" fill="url(#scanGrad)">
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0,10; 0,82; 0,10"
          dur="2.5s"
          repeatCount="indefinite"
        />
      </rect>
    </svg>
  );
}

// ── EDGE SYNC SVG ─────────────────────────────────────────────
function EdgeSync() {
  return (
    <svg viewBox="0 0 140 80" style={{ width: '100%', maxWidth: 140, overflow: 'visible' }}>
      {/* Edge device */}
      <rect x="4" y="22" width="28" height="36" rx="0" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      <rect x="8" y="26" width="20" height="14" rx="0" fill="#FF6B00" opacity="0.8" />
      <circle cx="18" cy="50" r="3" fill="#00FF66">
        <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
      </circle>
      {/* Cloud */}
      <ellipse cx="118" cy="38" rx="16" ry="10" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      <ellipse cx="108" cy="42" rx="10" ry="7" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      <ellipse cx="128" cy="42" rx="8" ry="6" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      {/* Data packets traveling */}
      {[0, 0.33, 0.66].map((offset, i) => (
        <circle key={i} cx="0" cy="38" r="4" fill="#FF6B00">
          <animateMotion
            dur="1.8s"
            repeatCount="indefinite"
            begin={`${offset * 1.8}s`}
            path="M36,0 C55,0 75,-8 98,0"
          />
        </circle>
      ))}
      {/* Connection line */}
      <path d="M36 38 C55 38 75 30 98 38" stroke="#2A4A70" strokeWidth="1" strokeDasharray="4 3" fill="none" />
      {/* Labels */}
      <text x="18" y="72" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#6B7C93">EDGE NODE</text>
      <text x="116" y="62" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#6B7C93">CLOUD</text>
      <text x="68" y="28" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#FF6B00">&lt;2s</text>
    </svg>
  );
}

// ── COMPLIANCE SEMAPHORE ──────────────────────────────────────
function ComplianceSemaphore() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPhase(p => (p + 1) % 4), 900);
    return () => clearInterval(id);
  }, []);

  const lights = [
    { color: '#FF3B30', label: 'RIESGO', active: phase === 0 },
    { color: '#C9933A', label: 'ALERTA', active: phase === 1 },
    { color: '#00FF66', label: 'OK',     active: phase === 2 || phase === 3 },
  ];

  return (
    <svg viewBox="0 0 60 110" style={{ width: '100%', maxWidth: 60, overflow: 'visible' }}>
      <rect x="15" y="5" width="30" height="90" rx="0" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      {lights.map((l, i) => (
        <g key={l.label}>
          <circle
            cx="30" cy={25 + i * 28}
            r="10"
            fill={l.active ? l.color : '#0A1628'}
            stroke={l.active ? l.color : '#2A4A70'}
            strokeWidth="2"
          >
            {l.active && l.color === '#00FF66' && (
              <animate attributeName="opacity" values="1;0.7;1" dur="1s" repeatCount="indefinite" />
            )}
          </circle>
          {l.active && (
            <circle cx="30" cy={25 + i * 28} r="14" fill="none" stroke={l.color} strokeWidth="1" opacity="0.3">
              <animate attributeName="r" values="10;18;10" dur="1.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="1.4s" repeatCount="indefinite" />
            </circle>
          )}
          <text x="30" y={25 + i * 28 + 3} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="5" fill="#1A3050" fontWeight="700">
            {l.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ── WALLET SVG ────────────────────────────────────────────────
function WalletCard() {
  return (
    <svg viewBox="0 0 130 80" style={{ width: '100%', maxWidth: 130, overflow: 'visible' }}>
      {/* Card body */}
      <rect x="4" y="12" width="90" height="56" rx="0" stroke="#2A4A70" strokeWidth="2" fill="#001F3F" />
      {/* Orange stripe */}
      <rect x="4" y="12" width="90" height="16" rx="0" fill="#FF6B00" />
      {/* Chip */}
      <rect x="14" y="18" width="16" height="12" rx="0" fill="#C9933A" />
      {/* Card number */}
      <text x="14" y="48" fontFamily="JetBrains Mono" fontSize="7" fill="#2A4A70" letterSpacing="3">
        •••• 4821
      </text>
      <text x="14" y="60" fontFamily="JetBrains Mono" fontSize="6" fill="#2A4A70">
        TRABAJADOR MX
      </text>
      {/* Fintech label */}
      <rect x="102" y="24" width="24" height="32" rx="0" stroke="#00FF66" strokeWidth="2" fill="#001F3F" />
      <text x="114" y="44" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#00FF66">$</text>
      <text x="114" y="52" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="5" fill="#6B7C93">CUENTA</text>
      {/* Arrow */}
      <path d="M96 38 L100 38" stroke="#FF6B00" strokeWidth="2" markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6" stroke="#FF6B00" strokeWidth="1" fill="none" />
        </marker>
      </defs>
    </svg>
  );
}

// ── STEPS ─────────────────────────────────────────────────────
const STEPS = [
  {
    num: '01',
    title: 'REGISTRO BIOMÉTRICO EN CAMPO',
    body: 'El trabajador llega a la obra. Edge node registra huella + foto en < 1 segundo. Funciona sin internet. Los datos se sincronizan al recuperar señal.',
    visual: <BiometricScanner />,
    detail: ['Huella dactilar + reconocimiento facial', 'Operación 100% offline', 'Sincronización automática < 2 seg', 'Sin colas, sin papel'],
  },
  {
    num: '02',
    title: 'SINCRONIZACIÓN EDGE → CLOUD',
    body: 'El edge node procesa localmente y sincroniza cuando hay conectividad. REPSE, SIROC e IMSS se actualizan en tiempo real. Nunca una multa por datos tardíos.',
    visual: <EdgeSync />,
    detail: ['Delta sync cada 30 segundos', 'Cola offline con garantía de entrega', 'Integración API IMSS/REPSE certificada', 'Audit log inmutable'],
  },
  {
    num: '03',
    title: 'COMPLIANCE AUTOMÁTICO',
    body: 'El sistema valida cada entrada contra reglas IMSS, REPSE y STPS en tiempo real. Si hay riesgo, alerta instantánea al superintendente. Cero sorpresas en auditorías.',
    visual: <ComplianceSemaphore />,
    detail: ['Motor de reglas REPSE/SIROC/IMSS/STPS', 'Alertas en tiempo real', 'Reportes automáticos semanales', 'Soporte en caso de auditoría'],
  },
  {
    num: '04',
    title: 'NÓMINA + BANCARIZACIÓN',
    body: 'Nómina calculada automáticamente, aprobada en un clic y pagada directo a cuenta del trabajador. El 80% sin banco recibe su cuenta digital en < 30 días.',
    visual: <WalletCard />,
    detail: ['Nómina calculada y pre-aprobada', 'Pago a cuenta digital o efectivo', 'Historial crediticio para el trabajador', 'Float fintech sobre saldos'],
  },
];

export default function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="section-pad section-void"
      style={{ borderBottom: '3px solid var(--border2)' }}
    >
      <div className="section-wrap">

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '4rem' }}
        >
          <div className="t-label" style={{ marginBottom: '0.75rem' }}>// 04 · CÓMO FUNCIONA</div>
          <h2 className="t-section">
            4 PASOS.<br />
            <span style={{ color: '#FF6B00' }}>TODO AUTOMATIZADO.</span>
          </h2>
          <p style={{
            marginTop: '1.25rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.88rem',
            color: '#6B7C93',
            maxWidth: 500,
            lineHeight: 1.65,
          }}>
            Desde que el trabajador llega hasta que cobra su sueldo.
            Sin papel, sin formularios, sin visitas a oficinas.
          </p>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: 'var(--border2)' }}>
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, x: i % 2 === 0 ? -32 : 32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: 'var(--mid)',
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '0',
              }}
              className="hiw-row"
            >
              {/* Visual panel */}
              <div style={{
                background: 'var(--blue)',
                borderBottom: '1px solid var(--border2)',
                padding: '2.5rem 2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 180,
              }}>
                <div style={{ width: '100%', maxWidth: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {step.visual}
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '2rem 2rem 2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '1rem' }}>
                  <span style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    fontWeight: 900,
                    fontStyle: 'italic',
                    fontSize: '3rem',
                    color: 'var(--orange)',
                    opacity: 0.3,
                    lineHeight: 1,
                  }}>{step.num}</span>
                  <h3 style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    fontWeight: 900,
                    fontStyle: 'italic',
                    fontSize: 'clamp(1rem, 2.2vw, 1.3rem)',
                    letterSpacing: '-0.02em',
                    color: 'var(--cream)',
                    lineHeight: 1.15,
                  }}>{step.title}</h3>
                </div>

                <p style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.8rem',
                  color: '#6B7C93',
                  lineHeight: 1.65,
                  marginBottom: '1.5rem',
                }}>{step.body}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {step.detail.map(d => (
                    <div key={d} style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.7rem',
                      color: 'var(--cream)',
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'flex-start',
                    }}>
                      <span style={{ color: 'var(--green)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <style>{`
          @media (min-width: 768px) {
            .hiw-row {
              grid-template-columns: 220px 1fr !important;
            }
            .hiw-row > div:first-child {
              border-bottom: none !important;
              border-right: 1px solid var(--border2);
            }
          }
        `}</style>
      </div>
    </section>
  );
}
