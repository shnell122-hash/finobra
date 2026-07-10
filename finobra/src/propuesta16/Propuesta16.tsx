import React, { useEffect, useRef } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import S01_Resumen from './sections/S01_Resumen';
import S02_Situacion from './sections/S02_Situacion';
import S03_Objetivo from './sections/S03_Objetivo';
import SA_Dolores from './sections/SA_Dolores';
import SB_Arquitectura from './sections/SB_Arquitectura';
import S04_Alcance from './sections/S04_Alcance';
import S05_Metodologia from './sections/S05_Metodologia';
import S06_Fases from './sections/S06_Fases';
import S07_Costos from './sections/S07_Costos';
import S08_Beneficios from './sections/S08_Beneficios';
import SC_PendientesCR from './sections/SC_PendientesCR';
import S09_ProximosPasos from './sections/S09_ProximosPasos';
import { C, F } from './tokens';

export default function Propuesta16() {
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
      <Hero />
      <S01_Resumen />
      <S02_Situacion />
      <S03_Objetivo />
      <SA_Dolores />
      <SB_Arquitectura />
      <S04_Alcance />
      <S05_Metodologia />
      <S06_Fases />
      <S07_Costos />
      <S08_Beneficios />
      <SC_PendientesCR />
      <S09_ProximosPasos />

      <footer style={{
        borderTop: `1px solid ${C.border}`,
        padding: '2rem',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '1rem',
      }}>
        <div style={{
          fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
          fontSize: '0.9rem', letterSpacing: '-0.05em', color: C.cream,
        }}>
          FIN<span style={{ color: C.orange }}>//</span>OBRA
        </div>
        <p style={{
          fontFamily: F.mono, fontSize: '0.58rem',
          letterSpacing: '0.15em', color: C.muted, textTransform: 'uppercase',
        }}>
          Documento confidencial · Propuesta v1.6 · Construcciones Ramírez · Julio 2026 · Ethos
        </p>
      </footer>
    </>
  );
}
