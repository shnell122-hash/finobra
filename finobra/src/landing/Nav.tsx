import React, { useEffect, useState } from 'react';

const links = [
  ['#problema', 'Problema'],
  ['#solucion', 'Solución'],
  ['#como-funciona', 'Cómo funciona'],
  ['#metricas', 'Métricas'],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      borderBottom: `2px solid ${scrolled ? 'var(--border2)' : 'transparent'}`,
      background: scrolled ? 'rgba(2,12,27,0.96)' : 'transparent',
      backdropFilter: scrolled ? 'blur(12px)' : 'none',
      transition: 'background 220ms ease-out, border-color 220ms ease-out',
      padding: '0.875rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <a href="#hero" style={{ textDecoration: 'none' }}>
        <span style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontWeight: 900,
          fontStyle: 'italic',
          fontSize: '1.25rem',
          letterSpacing: '-0.04em',
          color: 'var(--cream)',
        }}>
          FIN<span style={{ color: 'var(--orange)' }}>//</span>OBRA
        </span>
      </a>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <div style={{ display: 'none', gap: '1.75rem' }} className="nav-links">
          {links.map(([href, label]) => (
            <a key={href} href={href} style={{
              color: 'var(--muted)',
              fontSize: '0.68rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'color 180ms ease-out',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--orange)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}>
              {label}
            </a>
          ))}
        </div>
        <a href="#cta" className="btn-primary" style={{ fontSize: '0.68rem', padding: '0.5rem 1.1rem' }}>
          Solicitar Demo
        </a>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .nav-links { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
