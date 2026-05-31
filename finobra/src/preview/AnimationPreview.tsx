import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';

// ═══════════════════════════════════════
//  DESIGN TOKENS
// ═══════════════════════════════════════
const C = {
  void:   '#020C1B',
  orange: '#FF6B00',
  green:  '#00FF66',
  blue:   '#2A4A70',
  cream:  '#F7F4EF',
  muted:  '#6B7C93',
  red:    '#FF3B30',
  steel:  '#5A8FC0',
};

// ═══════════════════════════════════════
//  TAB 1 — 3D HERO BUILDING (R3F)
// ═══════════════════════════════════════
const MAT_COL  = new THREE.MeshStandardMaterial({ color:'#5A8FC0', emissive:'#1A3A60', emissiveIntensity:0.7, metalness:0.85, roughness:0.25 });
const MAT_SLAB = new THREE.MeshStandardMaterial({ color:'#8AABCC', roughness:0.8, transparent:true, opacity:0.82, side:THREE.DoubleSide });
const MAT_REBAR= new THREE.MeshStandardMaterial({ color:'#FF6B00', emissive:'#CC3300', emissiveIntensity:0.5, metalness:0.6, roughness:0.4 });
const MAT_GRID = new THREE.LineBasicMaterial({ color:'#FF6B00', transparent:true, opacity:0.15 });

const COLS = [[-4,0],[-4,1],[4,0],[4,1],[-4,2],[4,2],[-4,3],[4,3]] as [number,number][];
const FLOOR_H = 3.2, FLOORS = 4, BW = 9, BD = 6;

function Building({ progress }: { progress: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    // Gentle auto-rotation
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.18;
  });

  return (
    <group ref={groupRef}>
      {/* Ground grid */}
      {Array.from({ length: 11 }, (_, i) => i - 5).map(i => (
        <React.Fragment key={`gx${i}`}>
          <line_>
            <bufferGeometry setFromPoints={[new THREE.Vector3(i * 1.4, -0.05, -5), new THREE.Vector3(i * 1.4, -0.05, 5)]} />
            <primitive object={MAT_GRID} />
          </line_>
          <line_>
            <bufferGeometry setFromPoints={[new THREE.Vector3(-5, -0.05, i * 1.4), new THREE.Vector3(5, -0.05, i * 1.4)]} />
            <primitive object={MAT_GRID} />
          </line_>
        </React.Fragment>
      ))}

      {/* Floors */}
      {Array.from({ length: FLOORS }, (_, f) => (
        <group key={`fl${f}`} position={[0, f * FLOOR_H, 0]}>
          {/* Concrete slab */}
          <mesh material={MAT_SLAB} position={[0, 0.12, 0]}>
            <boxGeometry args={[BW, 0.25, BD]} />
          </mesh>
          {/* Slab edge lines */}
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(BW, 0.25, BD)]} />
            <lineBasicMaterial color="#FF6B00" transparent opacity={0.7} />
          </lineSegments>
          {/* Columns */}
          {COLS.map(([xr, zr], ci) => {
            const x = xr; const z = (zr === 0 ? -1 : 1) * BD * 0.5;
            return (
              <group key={ci} position={[x, 0, z]}>
                <mesh material={MAT_COL}>
                  <boxGeometry args={[0.4, FLOOR_H, 0.4]} />
                </mesh>
                <lineSegments position={[0, 0, 0]}>
                  <edgesGeometry args={[new THREE.BoxGeometry(0.4, FLOOR_H, 0.4)]} />
                  <lineBasicMaterial color="#4A9AFF" transparent opacity={0.9} />
                </lineSegments>
              </group>
            );
          })}
          {/* Cross-beams */}
          {[-BD/2 + 0.2, BD/2 - 0.2].map((bz, bi) => (
            <mesh key={bi} material={MAT_REBAR} position={[0, FLOOR_H * 0.5, bz]}>
              <boxGeometry args={[BW, 0.18, 0.18]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function HeroScene() {
  return (
    <Canvas
      camera={{ position: [16, 10, 16], fov: 55 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#001428']} />
      <fog attach="fog" args={['#001428', 30, 80]} />
      <ambientLight intensity={1.2} color="#6080A0" />
      <directionalLight position={[10, 20, 10]} intensity={2.2} color="#E8E0D8" />
      <directionalLight position={[-8, 6, -8]} intensity={0.8} color="#FF8040" />
      <directionalLight position={[0, -5, 10]} intensity={0.4} color="#4080C0" />
      <Building progress={{ current: 1 }} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.65}
      />
    </Canvas>
  );
}

// ═══════════════════════════════════════
//  TAB 2 — SIGNAL PARTICLES (Canvas 2D)
// ═══════════════════════════════════════
interface Packet {
  x0:number; y0:number; cpx:number; cpy:number; x1:number; y1:number;
  t:number; speed:number; size:number; color:0|1|2;
}

function bez(t:number, p0:number, cp:number, p1:number) {
  const s = 1-t; return s*s*p0 + 2*s*t*cp + t*t*p1;
}

function spawnPacket(W:number, H:number): Packet {
  const left = Math.random() > 0.5;
  const y0 = H * (0.05 + Math.random() * 0.88);
  const y1 = y0 + (Math.random() - 0.5) * H * 0.38;
  const color = Math.random() < 0.12 ? 1 : Math.random() < 0.1 ? 2 : 0;
  return {
    x0: left ? -8 : W+8, y0,
    cpx: W * (0.2 + Math.random() * 0.6),
    cpy: (y0+y1)/2 + (Math.random()-0.5)*200,
    x1: left ? W+8 : -8, y1,
    t: Math.random(),
    speed: 0.0025 + Math.random() * 0.004,
    size: 1.4 + Math.random() * 2.4,
    color: color as 0|1|2,
  };
}

const HUB_POS = [[0.1,0.18],[0.9,0.22],[0.18,0.55],[0.82,0.6],[0.5,0.12],[0.5,0.85]];
const COL = ['rgba(0,255,102,', 'rgba(255,107,0,', 'rgba(42,100,180,'];

function SignalCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W * devicePixelRatio; canvas.height = H * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    const pkts: Packet[] = Array.from({length:50}, () => spawnPacket(W, H));
    let frame = 0, raf: number;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      // Hubs
      HUB_POS.forEach(([xr, yr], i) => {
        const hx = xr*W, hy = yr*H;
        const pulse = 0.5 + 0.5 * Math.sin(frame*0.02 + i*1.1);
        const r = 3 + pulse * 3;
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, r*5);
        g.addColorStop(0, `rgba(0,255,102,${0.18*pulse})`);
        g.addColorStop(1, 'rgba(0,255,102,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(hx, hy, r*5, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 0.6 + 0.4*pulse;
        ctx.fillStyle = '#00FF66';
        ctx.beginPath(); ctx.arc(hx, hy, r*0.7, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Mesh lines between nearby hubs
      HUB_POS.forEach(([ax, ay], i) => {
        HUB_POS.forEach(([bx, by], j) => {
          if (j <= i) return;
          if (Math.hypot(ax-bx, ay-by) > 0.5) return;
          const pulse = 0.3 + 0.3 * Math.sin(frame*0.015 + i);
          ctx.strokeStyle = `rgba(0,255,102,${pulse * 0.25})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4,8]);
          ctx.beginPath();
          ctx.moveTo(ax*W, ay*H); ctx.lineTo(bx*W, by*H); ctx.stroke();
          ctx.setLineDash([]);
        });
      });

      // Packets
      pkts.forEach((p, idx) => {
        p.t += p.speed;
        if (p.t >= 1) { Object.assign(pkts[idx], spawnPacket(W, H)); pkts[idx].t = 0; return; }
        const x = bez(p.t, p.x0, p.cpx, p.x1);
        const y = bez(p.t, p.y0, p.cpy, p.y1);
        const fade = p.t < 0.08 ? p.t/0.08 : p.t > 0.88 ? (1-p.t)/0.12 : 1;
        const c = COL[p.color];
        ctx.globalAlpha = fade * 0.12;
        ctx.fillStyle = c + '1)';
        ctx.beginPath(); ctx.arc(x, y, p.size*3, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = fade * 0.55;
        ctx.fillStyle = c + '1)';
        ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Labels
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0,255,102,0.4)';
      ctx.fillText('EDGE → CLOUD', 12, 20);
      ctx.fillText('TIEMPO REAL', 12, 36);

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas ref={ref} style={{ width:'100%', height:'100%', display:'block' }} />
  );
}

// ═══════════════════════════════════════
//  TAB 3 — COVERAGE NETWORK (Canvas 2D)
// ═══════════════════════════════════════
const NODES_POS = [[0.5,0.5],[0.2,0.2],[0.8,0.2],[0.2,0.8],[0.8,0.8],[0.5,0.15],[0.5,0.85],[0.15,0.5],[0.85,0.5]];
const WORKERS_POS = [[0.3,0.35],[0.55,0.3],[0.7,0.6],[0.4,0.7],[0.6,0.75],[0.25,0.55],[0.75,0.4],[0.5,0.55]];

function CoverageCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const prog = useRef(0);
  const dir  = useRef(1);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let W = canvas.offsetWidth/2, H = canvas.offsetHeight;
    canvas.width = canvas.offsetWidth * devicePixelRatio;
    canvas.height = canvas.offsetHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    W = canvas.offsetWidth / 2;

    let frame = 0, raf: number;

    const drawSide = (side: 'antes'|'ahora') => {
      const isA = side === 'antes';
      const ox = isA ? 0 : W;
      ctx.fillStyle = isA ? '#0D0D0D' : '#030D18';
      ctx.fillRect(ox, 0, W, H);

      // Grid
      ctx.strokeStyle = isA ? 'rgba(60,60,60,0.35)' : 'rgba(26,48,80,0.45)';
      ctx.lineWidth = 0.5;
      for (let x=0; x<=W; x+=28) { ctx.beginPath(); ctx.moveTo(ox+x,0); ctx.lineTo(ox+x,H); ctx.stroke(); }
      for (let y=0; y<=H; y+=28) { ctx.beginPath(); ctx.moveTo(ox,y); ctx.lineTo(ox+W,y); ctx.stroke(); }

      // Building outline
      ctx.strokeStyle = isA ? '#333' : '#2A4A70';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox+W*0.07, H*0.08, W*0.86, H*0.84);

      const p = prog.current;
      const rad = Math.min(W,H)*0.22;

      NODES_POS.forEach(([nx,ny], i) => {
        const px = ox + nx*W, py = ny*H;
        if (isA) {
          if (i >= 3) return;
          ctx.beginPath(); ctx.arc(px, py, rad*0.6, 0, Math.PI*2);
          ctx.strokeStyle = 'rgba(255,59,48,0.22)'; ctx.lineWidth=1; ctx.stroke();
          ctx.fillStyle = 'rgba(255,59,48,0.85)';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI*2); ctx.fill();
        } else {
          const rp = Math.max(0, Math.min((p - i*0.09)/0.14, 1));
          if (rp <= 0) return;
          const r = rad * rp;
          const g = ctx.createRadialGradient(px,py,0,px,py,r);
          g.addColorStop(0, `rgba(0,255,102,${0.12*rp})`);
          g.addColorStop(0.7, `rgba(0,255,102,${0.05*rp})`);
          g.addColorStop(1, 'rgba(0,255,102,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI*2); ctx.fill();

          const pulse = 0.75 + 0.25*Math.sin(frame*0.05 + i*0.8);
          ctx.fillStyle = `rgba(0,255,102,${rp*pulse})`;
          ctx.beginPath(); ctx.arc(px, py, 5*rp, 0, Math.PI*2); ctx.fill();
        }
      });

      // Mesh lines (ahora)
      if (!isA && p > 0.15) {
        NODES_POS.forEach(([ax,ay], i) => {
          NODES_POS.forEach(([bx,by], j) => {
            if (j<=i || Math.hypot(ax-bx, ay-by) > 0.55) return;
            const lp = Math.max(0, Math.min((p - Math.max(i,j)*0.08 - 0.1)/0.18, 1));
            if (lp<=0) return;
            ctx.beginPath();
            ctx.moveTo(ox+ax*W, ay*H); ctx.lineTo(ox+bx*W, by*H);
            ctx.strokeStyle = `rgba(0,255,102,${lp*0.3})`; ctx.lineWidth=1; ctx.stroke();
          });
        });
      }

      // Workers
      WORKERS_POS.forEach(([wx,wy], i) => {
        const px = ox+wx*W, py = wy*H;
        if (isA) {
          const blind = i > 2;
          ctx.fillStyle = blind ? 'rgba(255,59,48,0.75)' : 'rgba(255,107,0,0.9)';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI*2); ctx.fill();
          if (blind) {
            ctx.strokeStyle = 'rgba(255,59,48,0.6)'; ctx.lineWidth=1.5;
            ctx.beginPath(); ctx.moveTo(px-5,py-5); ctx.lineTo(px+5,py+5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(px+5,py-5); ctx.lineTo(px-5,py+5); ctx.stroke();
          }
        } else {
          const wp = Math.max(0, Math.min((p - i*0.06 - 0.25)/0.12, 1));
          if (wp<=0) return;
          ctx.fillStyle = `rgba(255,107,0,${wp*0.9})`;
          ctx.beginPath(); ctx.arc(px, py, 4*wp, 0, Math.PI*2); ctx.fill();
          let md=Infinity, nnx=0, nny=0;
          NODES_POS.forEach(([nx,ny]) => { const d=Math.hypot(wx-nx,wy-ny); if(d<md){md=d;nnx=ox+nx*W;nny=ny*H;} });
          ctx.strokeStyle = `rgba(0,255,102,${wp*0.5})`; ctx.lineWidth=1;
          ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(nnx,nny); ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // Labels
      ctx.font = '700 10px "JetBrains Mono",monospace';
      ctx.fillStyle = isA ? '#444' : '#2A4A70';
      ctx.fillText(isA ? 'ANTES' : 'AHORA', ox+12, 22);
      ctx.font = '400 9px "JetBrains Mono",monospace';
      ctx.fillStyle = isA ? 'rgba(255,59,48,0.75)' : 'rgba(0,255,102,0.8)';
      ctx.fillText(isA ? 'PUNTOS CIEGOS: 62%' : 'COBERTURA: 100%', ox+12, 37);
    };

    const draw = () => {
      frame++;
      // Auto-animate progress back and forth
      prog.current += dir.current * 0.004;
      if (prog.current >= 1.2) dir.current = -1;
      if (prog.current <= -0.1) dir.current = 1;
      prog.current = Math.max(0, Math.min(1, prog.current));

      ctx.clearRect(0, 0, W*2, H);
      drawSide('antes');
      drawSide('ahora');

      // Divider
      ctx.strokeStyle = '#2A4A70'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} style={{ width:'100%', height:'100%', display:'block' }} />;
}

// ═══════════════════════════════════════
//  MAIN VIEWER
// ═══════════════════════════════════════
const TABS = [
  { id: 'hero',     label: '01 · HERO 3D',      desc: 'Edificio I-beam · Viaje intra-muro · Three.js R3F' },
  { id: 'signals',  label: '02 · SEÑALES',       desc: 'Edge→Cloud data packets · Canvas 2D · Bezier paths' },
  { id: 'coverage', label: '03 · COBERTURA',     desc: 'Antes/Ahora · Sensor mesh · Scroll-driven reveal' },
];

export default function AnimationPreview() {
  const [active, setActive] = useState<'hero'|'signals'|'coverage'>('hero');

  return (
    <div style={{
      minHeight: '100vh',
      background: C.void,
      color: C.cream,
      fontFamily: "'JetBrains Mono', monospace",
      display: 'flex',
      flexDirection: 'column',
    }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,900;1,900&family=JetBrains+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div style={{
        borderBottom: `2px solid ${C.blue}`,
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
      }}>
        <div>
          <div style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 900,
            fontStyle: 'italic',
            fontSize: '1.3rem',
            letterSpacing: '-0.02em',
          }}>
            FIN<span style={{ color: C.orange }}>//</span>OBRA
          </div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: C.muted, marginTop: '0.1rem' }}>
            ANIMATION PREVIEW · 3 SYSTEMS
          </div>
        </div>
        <div style={{ fontSize: '0.6rem', color: C.muted, letterSpacing: '0.12em' }}>
          R3F · GSAP · CANVAS 2D
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: `2px solid ${C.blue}`,
        overflowX: 'auto',
      }}>
        {TABS.map(tab => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id as any)}
              style={{
                flex: '1 1 auto',
                background: isActive ? '#001428' : 'transparent',
                border: 'none',
                borderRight: `1px solid ${C.blue}`,
                borderBottom: isActive ? `3px solid ${C.orange}` : '3px solid transparent',
                color: isActive ? C.cream : C.muted,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                padding: '0.8rem 1.2rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                textAlign: 'left',
                transition: 'color 0.15s, border-color 0.15s',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Description bar */}
      <div style={{
        padding: '0.6rem 1.5rem',
        fontSize: '0.65rem',
        color: C.muted,
        letterSpacing: '0.08em',
        borderBottom: `1px solid ${C.blue}`,
        background: '#010A15',
      }}>
        {TABS.find(t => t.id === active)?.desc}
      </div>

      {/* Viewer */}
      <div style={{ flex: 1, position: 'relative', minHeight: 400 }}>
        {active === 'hero' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <HeroScene />
            <div style={{
              position: 'absolute',
              bottom: '1.5rem',
              left: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              pointerEvents: 'none',
            }}>
              {[
                ['PISOS', '4'],
                ['COLUMNAS', '8 I-BEAM'],
                ['MATERIAL', 'CONCRETO + ACERO'],
                ['RENDER', 'THREE.JS R3F'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.6rem' }}>
                  <span style={{ color: C.muted, letterSpacing: '0.15em' }}>{k}</span>
                  <span style={{ color: C.orange, fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              fontSize: '0.58rem',
              color: C.muted,
              letterSpacing: '0.1em',
              textAlign: 'right',
              pointerEvents: 'none',
            }}>
              ARRASTRA PARA ROTAR
            </div>
          </div>
        )}

        {active === 'signals' && (
          <div style={{ position: 'absolute', inset: 0, background: '#010A15' }}>
            <SignalCanvas />
            <div style={{
              position: 'absolute',
              bottom: '1.5rem',
              left: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              pointerEvents: 'none',
            }}>
              {[
                ['PARTÍCULAS', '50 DATA PACKETS'],
                ['RUTAS', 'BÉZIER CUADRÁTICA'],
                ['HUBS', '6 NODOS EDGE'],
                ['PALETA', 'GREEN · ORANGE · BLUE'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.6rem' }}>
                  <span style={{ color: C.muted, letterSpacing: '0.15em' }}>{k}</span>
                  <span style={{ color: C.green, fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'coverage' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <CoverageCanvas />
            <div style={{
              position: 'absolute',
              bottom: '1.5rem',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '2rem',
              pointerEvents: 'none',
            }}>
              <div style={{ fontSize: '0.6rem', textAlign: 'center' }}>
                <div style={{ color: C.red, fontWeight: 700, fontSize: '1.1rem' }}>62%</div>
                <div style={{ color: C.muted, letterSpacing: '0.12em' }}>PUNTOS CIEGOS</div>
              </div>
              <div style={{ fontSize: '0.6rem', textAlign: 'center' }}>
                <div style={{ color: C.green, fontWeight: 700, fontSize: '1.1rem' }}>100%</div>
                <div style={{ color: C.muted, letterSpacing: '0.12em' }}>COBERTURA</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer strip */}
      <div style={{
        borderTop: `2px solid ${C.blue}`,
        padding: '0.6rem 1.5rem',
        display: 'flex',
        gap: '1.5rem',
        fontSize: '0.58rem',
        color: C.muted,
        letterSpacing: '0.1em',
        flexWrap: 'wrap',
      }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id as any)}
            style={{
              background: 'none',
              border: 'none',
              color: active === tab.id ? C.orange : C.muted,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.58rem',
              letterSpacing: '0.1em',
              cursor: 'pointer',
              padding: 0,
              fontWeight: active === tab.id ? 700 : 400,
            }}
          >
            {tab.label}
          </button>
        ))}
        <span style={{ marginLeft: 'auto' }}>
          LANDING: <a href="/finobra/landing.html" style={{ color: C.orange, textDecoration: 'none' }}>ruby.lease/finobra/landing</a>
        </span>
      </div>
    </div>
  );
}
