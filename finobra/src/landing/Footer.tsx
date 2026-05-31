import React from 'react';

const NAV = [
  ['#problema',     'Problema'],
  ['#solucion',     'Solución'],
  ['#como-funciona','Cómo funciona'],
  ['#metricas',     'Métricas'],
  ['#cta',          'Demo'],
];

const LEGAL = [
  'Aviso de Privacidad',
  'Términos de Uso',
  'REPSE Certificado',
];

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--void)',
      borderTop: '2px solid var(--border)',
      padding: '3rem 1.5rem 2rem',
    }}>
      <div className="section-wrap">

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem', marginBottom: '3rem' }}>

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
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.65, maxWidth: '300px' }}>
              Plataforma edge-first para control biométrico, nómina y compliance REPSE/SIROC/IMSS en obras de construcción en México.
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
              <a href="mailto:demo@finobra.mx" style={{ color: 'var(--orange)', fontSize: '0.8rem', textDecoration: 'none' }}>
                demo@finobra.mx
              </a>
              <span style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                Ciudad de México · Monterrey · Guadalajara
              </span>
              <div style={{ marginTop: '0.5rem' }}>
                <a href="/finobra/estudio" style={{ color: 'var(--muted)', fontSize: '0.75rem', textDecoration: 'none', borderBottom: '1px solid var(--border)' }}>
                  Ver Estudio de Mercado →
                </a>
              </div>
              <div style={{ marginTop: '0.25rem' }}>
                <a href="/finobra/presentacion" style={{ color: 'var(--muted)', fontSize: '0.75rem', textDecoration: 'none', borderBottom: '1px solid var(--border)' }}>
                  Ver Deck de Presentación →
                </a>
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

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.1em' }}>
            © 2026 FinObra · Todos los derechos reservados
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {LEGAL.map(l => (
              <span key={l} style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.08em', cursor: 'pointer' }}>
                {l}
              </span>
            ))}
          </div>

          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.1em' }}>
            SISTEMA ACTIVO <span className="blink" style={{ color: 'var(--green)' }}>■</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
