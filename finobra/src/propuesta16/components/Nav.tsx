import React from 'react';
import { C, F } from '../tokens';

export default function Nav() {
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
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <span style={{
          fontFamily: F.mono, fontSize: '0.52rem',
          letterSpacing: '0.15em', color: C.muted,
          textTransform: 'uppercase',
        }}>
          Propuesta Confidencial · v1.6
        </span>
        <a href="/contrato" style={{
          fontFamily: F.mono, fontSize: '0.52rem', fontWeight: 700,
          letterSpacing: '0.15em', color: C.void, background: C.orange,
          padding: '0.25rem 0.7rem', textTransform: 'uppercase',
          textDecoration: 'none', display: 'inline-block',
        }}>
          Ver contrato →
        </a>
        <span style={{
          fontFamily: F.mono, fontSize: '0.52rem', fontWeight: 700,
          letterSpacing: '0.15em', color: C.orange,
          border: `1px solid ${C.orange}`, padding: '0.2rem 0.6rem',
          textTransform: 'uppercase',
        }}>
          Julio 2026
        </span>
      </div>
    </nav>
  );
}
