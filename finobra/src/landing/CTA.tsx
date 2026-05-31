import React, { useState } from 'react';
import { motion } from 'framer-motion';

const FIELDS = [
  { id: 'name',       label: 'Nombre completo',    type: 'text',   placeholder: 'Ing. Carlos López' },
  { id: 'email',      label: 'Correo empresarial', type: 'email',  placeholder: 'carlos@constructora.mx' },
  { id: 'phone',      label: 'Teléfono',           type: 'tel',    placeholder: '+52 55 1234 5678' },
  { id: 'company',    label: 'Empresa / Constructora', type: 'text', placeholder: 'Constructora XYZ' },
  { id: 'workers',    label: 'Número de trabajadores', type: 'number', placeholder: '150' },
];

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function CTA() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>('idle');

  const handleChange = (id: string, val: string) => setForm(f => ({ ...f, [id]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    // Simulate submit — replace with real endpoint
    setTimeout(() => setStatus('sent'), 1200);
  };

  return (
    <section id="cta" className="section-pad" style={{ borderBottom: '2px solid var(--border)', background: 'var(--blue)' }}>
      <div className="section-wrap">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem', alignItems: 'start' }}>

          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="tag" style={{ marginBottom: '1rem' }}>// 05 · DEMO</div>
            <h2 className="t-section" style={{ marginBottom: '1.5rem' }}>
              EMPIEZA HOY.<br />
              <span style={{ color: 'var(--orange)' }}>SIN RIESGO.</span>
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '420px' }}>
              Demo personalizado en tu obra en 48 horas. Configuración gratuita para el primer piloto. Contrato mensual, sin permanencia.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                '✓ Setup gratuito en tu primera obra',
                '✓ Sin contrato de permanencia',
                '✓ Soporte en campo 7×24',
                '✓ Primer mes de prueba bonificado',
              ].map(item => (
                <div key={item} style={{ fontSize: '0.82rem', color: 'var(--cream)', display: 'flex', gap: '0.5rem', letterSpacing: '0.04em' }}>
                  {item}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <div className="t-label" style={{ marginBottom: '0.5rem' }}>HABLAR CON VENTAS</div>
              <a href="mailto:demo@finobra.mx" style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: '1rem',
                color: 'var(--orange)',
                textDecoration: 'none',
                letterSpacing: '0.04em',
              }}>
                demo@finobra.mx
              </a>
            </div>
          </motion.div>

          {/* Right: form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            {status === 'sent' ? (
              <div style={{
                border: '2px solid var(--green)',
                padding: '3rem 2rem',
                textAlign: 'center',
                background: 'rgba(0,255,102,0.04)',
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>✓</div>
                <div style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: '1.5rem',
                  color: 'var(--green)',
                  letterSpacing: '-0.02em',
                  marginBottom: '0.75rem',
                }}>
                  SOLICITUD RECIBIDA
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.65 }}>
                  Un ejecutivo de FinObra te contactará en menos de 24 horas para agendar el demo en tu obra.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{
                border: '2px solid var(--border2)',
                padding: '2rem',
                background: 'var(--void)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}>
                <div className="tag tag-orange" style={{ marginBottom: '0.25rem' }}>
                  SOLICITAR DEMO GRATUITO
                </div>

                {FIELDS.map(f => (
                  <div key={f.id}>
                    <label htmlFor={f.id} className="form-label">{f.label}</label>
                    <input
                      id={f.id}
                      type={f.type}
                      placeholder={f.placeholder}
                      className="form-input"
                      value={form[f.id] ?? ''}
                      onChange={e => handleChange(f.id, e.target.value)}
                      required
                    />
                  </div>
                ))}

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={status === 'sending'}
                  style={{
                    width: '100%',
                    textAlign: 'center',
                    opacity: status === 'sending' ? 0.7 : 1,
                    cursor: status === 'sending' ? 'wait' : 'pointer',
                  }}
                >
                  {status === 'sending' ? 'ENVIANDO...' : 'AGENDAR DEMO →'}
                </button>

                <p style={{ fontSize: '0.6rem', color: 'var(--muted)', letterSpacing: '0.08em', textAlign: 'center' }}>
                  Sin spam. Datos protegidos bajo Ley Federal de Protección de Datos.
                </p>
              </form>
            )}
          </motion.div>
        </div>

        <style>{`
          @media (min-width: 768px) {
            #cta .section-wrap > div {
              grid-template-columns: 1fr 1fr !important;
            }
          }
        `}</style>
      </div>
    </section>
  );
}
