import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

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
};

// ═══════════════════════════════════════
//  TAB 1 — 3D HERO BUILDING (R3F)
// ═══════════════════════════════════════
const MAT_COL  = new THREE.MeshStandardMaterial({ color:'#5A8FC0', emissive:'#1A3A60', emissiveIntensity:0.7, metalness:0.85, roughness:0.25 });
const MAT_SLAB = new THREE.MeshStandardMaterial({ color:'#8AABCC', roughness:0.8, transparent:true, opacity:0.82, side:THREE.DoubleSide });
const MAT_REBAR= new THREE.MeshStandardMaterial({ color:'#FF6B00', emissive:'#CC3300', emissiveIntensity:0.5, metalness:0.6, roughness:0.4 });

const COLS: [number, number][] = [[-4,0],[-4,1],[4,0],[4,1],[-4,2],[4,2],[-4,3],[4,3]];
const FLOOR_H = 3.2, FLOORS = 4, BW = 9, BD = 6;

function Building() {
  const groupRef = useRef<THREE.Group>(null!);

  // Pre-compute edge geometries once (never recreated)
  const slabEdgeGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW, 0.25, BD)), []
  );
  const colEdgeGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, FLOOR_H, 0.4)), []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.18;
  });

  return (
    <group ref={groupRef}>
      {/* Ground grid — gridHelper is a valid R3F primitive */}
      <gridHelper args={[16, 14, '#441A00', '#331000']} position={[0, -0.05, 0]} />

      {Array.from({ length: FLOORS }, (_, f) => (
        <group key={f} position={[0, f * FLOOR_H, 0]}>
          {/* Concrete slab */}
          <mesh material={MAT_SLAB} position={[0, 0.12, 0]}>
            <boxGeometry args={[BW, 0.25, BD]} />
          </mesh>
          {/* Slab edge wireframe */}
          <lineSegments geometry={slabEdgeGeo} position={[0, 0.12, 0]}>
            <lineBasicMaterial color="#FF6B00" transparent opacity={0.75} />
          </lineSegments>

          {/* Columns */}
          {COLS.map(([xr, zr], ci) => {
            const z = (zr === 0 ? -1 : 1) * BD * 0.5;
            return (
              <group key={ci} position={[xr, 0, z]}>
                <mesh material={MAT_COL}>
                  <boxGeometry args={[0.4, FLOOR_H, 0.4]} />
                </mesh>
                <lineSegments geometry={colEdgeGeo}>
                  <lineBasicMaterial color="#4A9AFF" transparent opacity={0.9} />
                </lineSegments>
              </group>
            );
          })}

          {/* Horizontal beams */}
          {([-BD / 2 + 0.2, BD / 2 - 0.2] as number[]).map((bz, bi) => (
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
      camera={{ position: [18, 12, 18], fov: 52 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#001428']} />
      <fog attach="fog" args={['#001428', 35, 80]} />
      <ambientLight intensity={1.2} color="#6080A0" />
      <directionalLight position={[10, 20, 10]} intensity={2.2} color="#E8E0D8" />
      <directionalLight position={[-8, 6, -8]} intensity={0.8} color="#FF8040" />
      <directionalLight position={[0, -5, 10]} intensity={0.4} color="#4080C0" />
      <Building />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.6}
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
  t:number; speed:number; size:number; col:0|1|2;
}

function bez(t:number, p0:number, cp:number, p1:number) {
  const s = 1-t; return s*s*p0 + 2*s*t*cp + t*t*p1;
}

function spawnPacket(W:number, H:number): Packet {
  const left = Math.random() > 0.5;
  const y0 = H * (0.05 + Math.random() * 0.88);
  const y1 = y0 + (Math.random() - 0.5) * H * 0.38;
  const col: 0|1|2 = Math.random() < 0.12 ? 1 : Math.random() < 0.1 ? 2 : 0;
  return {
    x0: left ? -8 : W+8, y0,
    cpx: W * (0.2 + Math.random() * 0.6),
    cpy: (y0+y1)/2 + (Math.random()-0.5)*200,
    x1: left ? W+8 : -8, y1,
    t: Math.random(),
    speed: 0.0025 + Math.random() * 0.004,
    size: 1.4 + Math.random() * 2.4,
    col,
  };
}

const HUB_POS = [[0.1,0.18],[0.9,0.22],[0.18,0.55],[0.82,0.6],[0.5,0.12],[0.5,0.85]];
const PCOL = ['rgba(0,255,102,', 'rgba(255,107,0,', 'rgba(42,100,180,'];

function SignalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const pkts: Packet[] = Array.from({ length: 50 }, () => spawnPacket(W, H));
    let frame = 0, raf: number;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      // Hub nodes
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
          if (j <= i || Math.hypot(ax-bx, ay-by) > 0.5) return;
          const p = 0.3 + 0.3 * Math.sin(frame*0.015 + i);
          ctx.strokeStyle = `rgba(0,255,102,${p * 0.25})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 8]);
          ctx.beginPath();
          ctx.moveTo(ax*W, ay*H); ctx.lineTo(bx*W, by*H); ctx.stroke();
          ctx.setLineDash([]);
        });
      });

      // Data packets
      pkts.forEach((p, idx) => {
        p.t += p.speed;
        if (p.t >= 1) {
          Object.assign(pkts[idx], spawnPacket(W, H));
          pkts[idx].t = 0;
          return;
        }
        const x = bez(p.t, p.x0, p.cpx, p.x1);
        const y = bez(p.t, p.y0, p.cpy, p.y1);
        const fade = p.t < 0.08 ? p.t/0.08 : p.t > 0.88 ? (1-p.t)/0.12 : 1;
        const c = PCOL[p.col];
        ctx.globalAlpha = fade * 0.12;
        ctx.fillStyle = c + '1)';
        ctx.beginPath(); ctx.arc(x, y, p.size*3, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = fade * 0.55;
        ctx.fillStyle = c + '1)';
        ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      });

      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0,255,102,0.35)';
      ctx.fillText('EDGE → CLOUD', 14, 22);
      ctx.fillText('TIEMPO REAL', 14, 38);

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} style={{ width:'100%', height:'100%', display:'block' }} />;
}

// ═══════════════════════════════════════
//  TAB 3 — COVERAGE NETWORK (Canvas 2D)
// ═══════════════════════════════════════
const NODES_POS  = [[0.5,0.5],[0.2,0.2],[0.8,0.2],[0.2,0.8],[0.8,0.8],[0.5,0.15],[0.5,0.85],[0.15,0.5],[0.85,0.5]];
const WORKERS_POS= [[0.3,0.35],[0.55,0.3],[0.7,0.6],[0.4,0.7],[0.6,0.75],[0.25,0.55],[0.75,0.4],[0.5,0.55]];

function CoverageCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progRef = useRef(0);
  const dirRef  = useRef(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const fullW = canvas.offsetWidth;
    const H     = canvas.offsetHeight;
    canvas.width  = fullW * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    const W = fullW / 2; // each half

    let frame = 0, raf: number;

    const drawSide = (side: 'antes' | 'ahora') => {
      const isA = side === 'antes';
      const ox  = isA ? 0 : W;
      ctx.fillStyle = isA ? '#0D0D0D' : '#030D18';
      ctx.fillRect(ox, 0, W, H);

      // Blueprint grid
      ctx.strokeStyle = isA ? 'rgba(60,60,60,0.35)' : 'rgba(26,48,80,0.45)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= W; x += 28) {
        ctx.beginPath(); ctx.moveTo(ox+x, 0); ctx.lineTo(ox+x, H); ctx.stroke();
      }
      for (let y = 0; y <= H; y += 28) {
        ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox+W, y); ctx.stroke();
      }

      // Building footprint
      ctx.strokeStyle = isA ? '#333' : '#2A4A70';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox + W*0.07, H*0.08, W*0.86, H*0.84);

      const p   = progRef.current;
      const rad = Math.min(W, H) * 0.22;

      NODES_POS.forEach(([nx, ny], i) => {
        const px = ox + nx*W, py = ny*H;
        if (isA) {
          if (i >= 3) return;
          ctx.beginPath(); ctx.arc(px, py, rad*0.6, 0, Math.PI*2);
          ctx.strokeStyle = 'rgba(255,59,48,0.22)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = 'rgba(255,59,48,0.9)';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI*2); ctx.fill();
        } else {
          const rp = Math.max(0, Math.min((p - i*0.09) / 0.14, 1));
          if (rp <= 0) return;
          const r = rad * rp;
          const g = ctx.createRadialGradient(px, py, 0, px, py, r);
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
        NODES_POS.forEach(([ax, ay], i) => {
          NODES_POS.forEach(([bx, by], j) => {
            if (j <= i || Math.hypot(ax-bx, ay-by) > 0.55) return;
            const lp = Math.max(0, Math.min((p - Math.max(i,j)*0.08 - 0.1) / 0.18, 1));
            if (lp <= 0) return;
            ctx.beginPath();
            ctx.moveTo(ox+ax*W, ay*H); ctx.lineTo(ox+bx*W, by*H);
            ctx.strokeStyle = `rgba(0,255,102,${lp*0.3})`; ctx.lineWidth = 1; ctx.stroke();
          });
        });
      }

      // Workers
      WORKERS_POS.forEach(([wx, wy], i) => {
        const px = ox+wx*W, py = wy*H;
        if (isA) {
          const blind = i > 2;
          ctx.fillStyle = blind ? 'rgba(255,59,48,0.8)' : 'rgba(255,107,0,0.9)';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI*2); ctx.fill();
          if (blind) {
            ctx.strokeStyle = 'rgba(255,59,48,0.6)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(px-5, py-5); ctx.lineTo(px+5, py+5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(px+5, py-5); ctx.lineTo(px-5, py+5); ctx.stroke();
          }
        } else {
          const wp = Math.max(0, Math.min((p - i*0.06 - 0.25) / 0.12, 1));
          if (wp <= 0) return;
          ctx.fillStyle = `rgba(255,107,0,${wp*0.9})`;
          ctx.beginPath(); ctx.arc(px, py, 4*wp, 0, Math.PI*2); ctx.fill();
          let md = Infinity, nnx = 0, nny = 0;
          NODES_POS.forEach(([nx, ny]) => {
            const d = Math.hypot(wx-nx, wy-ny);
            if (d < md) { md = d; nnx = ox+nx*W; nny = ny*H; }
          });
          ctx.strokeStyle = `rgba(0,255,102,${wp*0.5})`; ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nnx, nny); ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // Labels
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = isA ? '#444' : '#2A4A70';
      ctx.fillText(isA ? 'ANTES' : 'AHORA', ox+12, 22);
      ctx.font = '400 9px "JetBrains Mono", monospace';
      ctx.fillStyle = isA ? 'rgba(255,59,48,0.75)' : 'rgba(0,255,102,0.8)';
      ctx.fillText(isA ? 'PUNTOS CIEGOS: 62%' : 'COBERTURA: 100%', ox+12, 37);
    };

    const draw = () => {
      frame++;
      // Auto-animate
      progRef.current += dirRef.current * 0.004;
      if (progRef.current >= 1.05) dirRef.current = -1;
      if (progRef.current <= -0.05) dirRef.current = 1;
      progRef.current = Math.max(0, Math.min(1, progRef.current));

      ctx.clearRect(0, 0, fullW, H);
      drawSide('antes');
      drawSide('ahora');

      // Divider
      ctx.strokeStyle = '#2A4A70'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} style={{ width:'100%', height:'100%', display:'block' }} />;
}

// ═══════════════════════════════════════
//  MAIN VIEWER
// ═══════════════════════════════════════
const TABS = [
  { id: 'hero',     label: '01 · HERO 3D',   desc: 'Edificio I-beam · Auto-rotate · Three.js R3F + OrbitControls' },
  { id: 'signals',  label: '02 · SEÑALES',    desc: 'Edge→Cloud data packets · 50 partículas · Bezier paths · Canvas 2D' },
  { id: 'coverage', label: '03 · COBERTURA',  desc: 'Antes 62% vs Ahora 100% · Sensor mesh · Canvas 2D auto-animated' },
] as const;

type TabId = typeof TABS[number]['id'];

export default function AnimationPreview() {
  const [active, setActive] = useState<TabId>('hero');

  return (
    <div style={{
      minHeight: '100vh',
      background: C.void,
      color: C.cream,
      fontFamily: "'JetBrains Mono', monospace",
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        borderBottom: `2px solid ${C.blue}`,
        padding: '0.9rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
      }}>
        <div>
          <div style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 900, fontStyle: 'italic',
            fontSize: '1.25rem', letterSpacing: '-0.02em',
          }}>
            FIN<span style={{ color: C.orange }}>//</span>OBRA
          </div>
          <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: C.muted, marginTop: '0.1rem' }}>
            ANIMATION PREVIEW · 3 SYSTEMS
          </div>
        </div>
        <div style={{ fontSize: '0.58rem', color: C.muted, letterSpacing: '0.12em' }}>
          R3F · CANVAS 2D · GSAP
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `2px solid ${C.blue}`, overflowX: 'auto' }}>
        {TABS.map(tab => {
          const on = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              style={{
                flex: '1 1 auto',
                background: on ? '#001428' : 'transparent',
                border: 'none',
                borderRight: `1px solid ${C.blue}`,
                borderBottom: on ? `3px solid ${C.orange}` : '3px solid transparent',
                color: on ? C.cream : C.muted,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em',
                padding: '0.75rem 1.1rem',
                cursor: 'pointer', whiteSpace: 'nowrap', textAlign: 'left',
                transition: 'color 0.12s, border-color 0.12s',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Description */}
      <div style={{
        padding: '0.55rem 1.5rem',
        fontSize: '0.62rem', color: C.muted, letterSpacing: '0.07em',
        borderBottom: `1px solid ${C.blue}`,
        background: '#010A15',
      }}>
        {TABS.find(t => t.id === active)?.desc}
      </div>

      {/* Viewport */}
      <div style={{ flex: 1, position: 'relative', minHeight: 420 }}>

        {active === 'hero' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <HeroScene />
            {/* Overlay labels */}
            <div style={{
              position: 'absolute', bottom: '1.25rem', left: '1.25rem',
              display: 'flex', flexDirection: 'column', gap: '0.35rem',
              pointerEvents: 'none',
            }}>
              {([['PISOS','4'],['COLUMNAS','8 I-BEAM'],['RENDER','THREE.JS R3F']] as [string,string][]).map(([k,v]) => (
                <div key={k} style={{ display:'flex', gap:'0.5rem', fontSize:'0.58rem' }}>
                  <span style={{ color: C.muted, letterSpacing:'0.12em' }}>{k}</span>
                  <span style={{ color: C.orange, fontWeight:700 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{
              position: 'absolute', top: '0.9rem', right: '1rem',
              fontSize: '0.55rem', color: C.muted, letterSpacing:'0.1em',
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
              position: 'absolute', bottom: '1.25rem', left: '1.25rem',
              display: 'flex', flexDirection: 'column', gap: '0.35rem',
              pointerEvents: 'none',
            }}>
              {([['PARTÍCULAS','50'],['RUTAS','BÉZIER QUAD'],['HUBS','6 NODOS EDGE']] as [string,string][]).map(([k,v]) => (
                <div key={k} style={{ display:'flex', gap:'0.5rem', fontSize:'0.58rem' }}>
                  <span style={{ color: C.muted, letterSpacing:'0.12em' }}>{k}</span>
                  <span style={{ color: C.green, fontWeight:700 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'coverage' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <CoverageCanvas />
            <div style={{
              position: 'absolute', bottom: '1.25rem', left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex', gap: '2.5rem',
              pointerEvents: 'none',
            }}>
              {([['62%', C.red, 'PUNTOS CIEGOS'], ['100%', C.green, 'COBERTURA']] as [string,string,string][]).map(([v,col,label]) => (
                <div key={label} style={{ textAlign: 'center', fontSize: '0.58rem' }}>
                  <div style={{ color: col, fontWeight:700, fontSize:'1.2rem', fontFamily:"'Inter Tight',sans-serif", fontStyle:'italic' }}>{v}</div>
                  <div style={{ color: C.muted, letterSpacing:'0.1em', marginTop:'0.15rem' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        borderTop: `2px solid ${C.blue}`,
        padding: '0.55rem 1.5rem',
        display: 'flex', gap: '1.5rem', flexWrap: 'wrap',
        fontSize: '0.56rem', color: C.muted, letterSpacing: '0.09em',
        alignItems: 'center',
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActive(t.id)} style={{
            background:'none', border:'none', cursor:'pointer', padding:0,
            color: active === t.id ? C.orange : C.muted,
            fontFamily:"'JetBrains Mono',monospace", fontSize:'0.56rem',
            letterSpacing:'0.09em', fontWeight: active === t.id ? 700 : 400,
          }}>
            {t.label}
          </button>
        ))}
        <span style={{ marginLeft: 'auto' }}>
          <a href="/finobra/landing.html" style={{ color: C.orange, textDecoration:'none' }}>
            → LANDING COMPLETA
          </a>
        </span>
      </div>
    </div>
  );
}
