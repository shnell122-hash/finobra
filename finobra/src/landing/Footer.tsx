import React from 'react';

const NAV = [
  ['#dolor',        'Problema'],
  ['#revenue',      'Ingresos'],
  ['#alcance',      'Alcance'],
  ['#como-funciona','Cómo funciona'],
  ['#cta',          'Demo'],
];

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--void)',
      borderTop: '3px solid var(--border2)',
      padding: '3rem 1.5rem 2rem',
    }}>
      <div className="section-wrap">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2.5rem',
          marginBottom: '3rem',
        }}>

          {/* Brand */}
          <div>
            <div style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: '1.8rem',
              letterSpacing: '-0.04em',
              color: 'var(--cream)',
              marginBottom: '0.75rem',
            }}>
              FIN<span style={{ color: 'var(--orange)' }}>//</span>OBRA
            </div>
            <p style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.78rem',
              color: 'var(--muted)',
              lineHeight: 1.65,
              maxWidth: 300,
            }}>
              Plataforma edge-first para control biométrico, nómina y compliance
              REPSE/SIROC/IMSS en obras de construcción en México.
            </p>
            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['REPSE', 'SIROC', 'IMSS'].map(b => (
                <span key={b} className="comp-badge" style={{ fontSize: '0.55rem' }}>✓ {b}</span>
              ))}
            </div>
          </div>

          {/* Nav */}
          <div>
            <div className="t-label" style={{ marginBottom: '1rem' }}>SECCIONES</div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {NAV.map(([href, label]) => (
                <a key={href} href={href} style={{
                  color: 'var(--muted)',
                  fontSize: '0.8rem',
                  textDecoration: 'none',
                  letterSpacing: '0.06em',
                  transition: 'color 180ms ease-out',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--orange)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}>
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <div className="t-label" style={{ marginBottom: '1rem' }}>CONTACTO</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <a href="mailto:demo@finobra.mx" style={{
                color: 'var(--orange)',
                fontSize: '0.8rem',
                textDecoration: 'none',
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                demo@finobra.mx
              </a>
              <span style={{
                color: 'var(--muted)',
                fontSize: '0.78rem',
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                Ciudad de México · Monterrey · Guadalajara
              </span>
              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <a href="/finobra/estudio" style={{
                  color: 'var(--muted)',
                  fontSize: '0.72rem',
                  textDecoration: 'none',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: '0.1em',
                  fontFamily: "'JetBrains Mono', monospace",
                  display: 'inline-block',
                }}>Ver Estudio de Mercado →</a>
                <a href="/finobra/presentacion" style={{
                  color: 'var(--muted)',
                  fontSize: '0.72rem',
                  textDecoration: 'none',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: '0.1em',
                  fontFamily: "'JetBrains Mono', monospace",
                  display: 'inline-block',
                }}>Ver Deck de Presentación →</a>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 768px) {
            footer .section-wrap > div:first-child {
              grid-template-columns: 2fr 1fr 1.5fr !important;
            }
          }
        `}</style>

        <div style={{
          borderTop: '2px solid var(--border)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.62rem',
            color: 'var(--muted)',
            letterSpacing: '0.1em',
          }}>
            © 2026 FinObra · Todos los derechos reservados
          </div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.62rem',
            color: 'var(--muted)',
            letterSpacing: '0.1em',
          }}>
            SISTEMA ACTIVO <span className="blink" style={{ color: 'var(--green)' }}>■</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
