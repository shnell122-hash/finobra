import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import AnimationPreview from './AnimationPreview';
import Session1 from './Session1';
import Session2 from './Session2';
import Session3 from './Session3';
import Session4 from './Session4';

const SESSIONS = [
  { id: 0, label: 'S0 · PRIMITIVOS', desc: 'Hero 3D · Señales básicas · Cobertura' },
  { id: 1, label: 'S1 · INMERSIVO',  desc: 'Fly-through · Glow · Mesh reveal · RuView' },
  { id: 2, label: 'S2 · SISTEMA',    desc: 'Sin puntos ciegos · 4 fases unificadas · 18s loop' },
  { id: 3, label: 'S3 · PREMIUM',    desc: 'Obra · Señales · Cobertura · RuView mejorados' },
  { id: 4, label: 'S4 · GRID',       desc: 'Fat Lines · LOD · Bloom · 4 simultáneas' },
];

function PreviewApp() {
  const [session, setSession] = useState(0);

  return (
    <div style={{ height:'100dvh', background:'#020C1B', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      {/* Session selector — thin top bar */}
      <div style={{
        background:'#010810',
        borderBottom:'1px solid #1A3050',
        padding:'0.35rem 1.5rem',
        display:'flex',
        gap:'2rem',
        alignItems:'center',
      }}>
        <span style={{
          fontFamily:"'JetBrains Mono',monospace",
          fontSize:'0.52rem',
          color:'#1A3050',
          letterSpacing:'0.22em',
          userSelect:'none',
        }}>
          ANIMATION LAB
        </span>
        {SESSIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setSession(s.id)}
            title={s.desc}
            style={{
              background: session===s.id ? '#001428' : 'transparent',
              border: 'none',
              borderBottom: session===s.id ? '2px solid #FF6B00' : '2px solid transparent',
              color: session===s.id ? '#F7F4EF' : '#2A4A70',
              fontFamily:"'JetBrains Mono',monospace",
              fontSize:'0.6rem',
              fontWeight:700,
              letterSpacing:'0.12em',
              padding:'0.25rem 0.65rem',
              cursor:'pointer',
              transition:'color 0.12s, border-color 0.12s',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Session content */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>
        {session === 0 ? <AnimationPreview /> : session === 1 ? <Session1 /> : session === 2 ? <Session2 /> : session === 3 ? <Session3 /> : <Session4 />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PreviewApp />
  </React.StrictMode>
);
