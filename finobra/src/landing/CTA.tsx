import React, { useState } from 'react';
import { motion } from 'framer-motion';

const FIELDS = [
  { id: 'name',    label: 'Nombre completo',       type: 'text',   placeholder: 'Ing. Carlos López' },
  { id: 'email',   label: 'Correo empresarial',     type: 'email',  placeholder: 'carlos@constructora.mx' },
  { id: 'phone',   label: 'Teléfono',               type: 'tel',    placeholder: '+52 55 1234 5678' },
  { id: 'company', label: 'Empresa / Constructora', type: 'text',   placeholder: 'Constructora XYZ' },
  { id: 'workers', label: 'Número de trabajadores', type: 'number', placeholder: '150' },
];

type Status = 'idle' | 'sending' | 'sent';

export default function CTA() {
  const [form, setForm]     = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => setStatus('sent'), 1200);
  };

  return (
    <section
      id="cta"
      className="section-pad section-orange"
      style={{ borderBottom: '3px solid #1A1A1A' }}
    >
      <div className="section-wrap">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '4rem',
          alignItems: 'start',
        }}>

          {/* Left copy */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{
              display: 'inline-block',
              border: '2px solid #1A1A1A',
              padding: '0.2rem 0.6rem',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#1A1A1A',
              marginBottom: '1.25rem',
            }}>// 05 · DEMO GRATUITO</div>

            <h2 style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: 'clamp(3rem, 8vw, 6rem)',
              letterSpacing: '-0.04em',
              lineHeight: 0.9,
              color: '#1A1A1A',
              marginBottom: '1.5rem',
            }}>
              EMPIEZA<br />HOY.
            </h2>

            <p style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.88rem',
              color: 'rgba(26,26,26,0.7)',
              lineHeight: 1.7,
              marginBottom: '2rem',
              maxWidth: 400,
            }}>
              Demo personalizado en tu obra en 48 horas.
              Sin permanencia. Sin costo de setup para el primer piloto.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.5rem' }}>
              {[
                '✓ Setup gratuito en tu primera obra',
                '✓ Sin contrato de permanencia',
                '✓ Soporte en campo 7×24',
                '✓ Primer mes bonificado',
              ].map(item => (
                <div key={item} style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.82rem',
                  color: '#1A1A1A',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}>{item}</div>
              ))}
            </div>

            <div style={{ borderTop: '2px solid rgba(26,26,26,0.25)', paddingTop: '1.5rem' }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.6rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(26,26,26,0.55)',
                marginBottom: '0.35rem',
              }}>HABLAR CON VENTAS</div>
              <a href="mailto:demo@finobra.mx" style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: '1rem',
                color: '#1A1A1A',
                textDecoration: 'none',
                letterSpacing: '0.04em',
                borderBottom: '2px solid #1A1A1A',
              }}>
                demo@finobra.mx
              </a>
            </div>
          </motion.div>

          {/* Right form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            {status === 'sent' ? (
              <div style={{
                border: '3px solid #1A1A1A',
                background: '#1A1A1A',
                padding: '3.5rem 2rem',
                textAlign: 'center',
              }}>
                <div style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: '3rem',
                  color: '#00FF66',
                  letterSpacing: '-0.03em',
                  marginBottom: '0.75rem',
                }}>✓ RECIBIDO</div>
                <p style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.82rem',
                  color: '#6B7C93',
                  lineHeight: 1.65,
                }}>
                  Un ejecutivo de FinObra te contactará en menos de 24 horas
                  para agendar el demo en tu obra.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{
                border: '3px solid #1A1A1A',
                background: '#1A1A1A',
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}>
                <div style={{
                  display: 'inline-block',
                  background: '#FF6B00',
                  color: '#1A1A1A',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  padding: '0.25rem 0.65rem',
                  marginBottom: '0.25rem',
                  alignSelf: 'flex-start',
                }}>SOLICITAR DEMO GRATUITO</div>

                {FIELDS.map(f => (
                  <div key={f.id}>
                    <label htmlFor={f.id} className="form-label">{f.label}</label>
                    <input
                      id={f.id}
                      type={f.type}
                      placeholder={f.placeholder}
                      className="form-input"
                      value={form[f.id] ?? ''}
                      onChange={e => setForm(prev => ({ ...prev, [f.id]: e.target.value }))}
                      required
                    />
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  style={{
                    border: '3px solid #FF6B00',
                    background: '#FF6B00',
                    color: '#1A1A1A',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    padding: '1rem',
                    cursor: status === 'sending' ? 'wait' : 'pointer',
                    opacity: status === 'sending' ? 0.7 : 1,
                    transition: 'opacity 120ms ease-out, transform 80ms ease-out',
                    width: '100%',
                  }}
                  onMouseEnter={e => { if (status !== 'sending') (e.currentTarget as HTMLButtonElement).style.background = '#1A1A1A'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#FF6B00'; }}
                  onMouseDown={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.97)'; }}
                  onMouseUp={e => { (e.currentTarget as HTMLButtonElement).style.transform = ''; }}
                >
                  {status === 'sending' ? 'ENVIANDO...' : 'AGENDAR DEMO →'}
                </button>

                <p style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.58rem',
                  color: '#6B7C93',
                  letterSpacing: '0.08em',
                  textAlign: 'center',
                  lineHeight: 1.5,
                }}>
                  Sin spam. Datos protegidos bajo Ley Federal de Protección de Datos Personales.
                </p>
              </form>
            )}
          </motion.div>
        </div>

        <style>{`
          @media (min-width: 900px) {
            #cta .section-wrap > div {
              grid-template-columns: 1fr 1fr !important;
            }
          }
        `}</style>
      </div>
    </section>
  );
}
