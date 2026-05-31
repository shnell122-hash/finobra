import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';

// ── Tokens ─────────────────────────────────────────────
const C = { void:'#020C1B',orange:'#FF6B00',green:'#00FF66',cyan:'#00D4FF',blue:'#2A4A70',cream:'#F7F4EF',muted:'#6B7C93' };

// ── Auto progress (GSAP, no re-renders) ────────────────
function useAutoProgress(dur=16) {
  const ref = useRef(0);
  useEffect(() => {
    const tl = gsap.timeline({ repeat:-1, yoyo:true });
    tl.to(ref, { current:1, duration:dur, ease:'power1.inOut' }); // principle 5: slow in/out
    return () => { tl.kill(); };
  }, [dur]);
  return ref;
}

// ── Progress bar (RAF, no React re-renders) ────────────
function ProgressBar({ progress }: { progress: React.MutableRefObject<number> }) {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf: number;
    const tick = () => {
      if (barRef.current) barRef.current.style.width = `${progress.current * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress]);
  return (
    <div style={{ position:'absolute', bottom:0, left:0, right:0, height:3, background:'rgba(42,74,112,0.3)' }}>
      <div ref={barRef} style={{ height:'100%', background:C.orange, width:'0%' }} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  SISTEMA COMPLETO — 4 phases in one scroll experience
// ═══════════════════════════════════════════════════════

//  Phase 0 (0.00–0.25)  → "La Obra"
//  Phase 1 (0.25–0.50)  → "Sensores activos"
//  Phase 2 (0.50–0.75)  → "Trabajadores conectados"
//  Phase 3 (0.75–1.00)  → "Vigilancia total — Sin puntos ciegos"

const BW = 9, BD = 6, FH = 3.5, NF = 4;

const COL_LAYOUT: [number,number][] = [[-4,0],[-4,1],[4,0],[4,1],[-4,2],[4,2],[-4,3],[4,3]];

// Camera arc path — principle 6: arcs, not straight lines
const CAM_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(22,16,22),    // 0.0  far overview
  new THREE.Vector3(14,11,14),    // 0.12 approaching
  new THREE.Vector3(7, 9, 7),     // 0.25 near exterior (end phase 0)
  new THREE.Vector3(2, 10, 2),    // 0.40 entering top
  new THREE.Vector3(0, 8, 0),     // 0.50 inside top (end phase 1)
  new THREE.Vector3(0, 4, 0),     // 0.65 mid building
  new THREE.Vector3(2, 1.2, 2),   // 0.75 ground (end phase 2)
  new THREE.Vector3(-8, 3.5, 13), // 0.90 low pull-back — WiFi rings fill foreground
  new THREE.Vector3(-12, 4, 16),  // 1.0  low angle: rings expand across screen (phase 3)
]);

// Sensor nodes positioned around building perimeter + top
const SENSOR_NODES = [
  new THREE.Vector3(7,  12.5,  7),
  new THREE.Vector3(-7, 10.5,  6),
  new THREE.Vector3(6,  7,   -7),
  new THREE.Vector3(-6, 3.5, -6),
  new THREE.Vector3(0,  13.5,  0),
  new THREE.Vector3(7,  3.5,  -6),
];

// Workers: [x, floor, z] — placed inside building
const WORKER_DEF: [number,number,number][] = [
  [2, NF-1, 1], [-2, NF-1, -1], [0, NF-1, 2],
  [2, NF-2, -1], [-2, NF-2, 1],
  [0, 0, 0], [2, 0, -2],
];

// Pre-compute nearest sensor for each worker
const CONN_PAIRS = WORKER_DEF.map(([x, fl, z]) => {
  const wp = new THREE.Vector3(x, fl*FH+0.9, z);
  let near = SENSOR_NODES[0], minD = Infinity;
  SENSOR_NODES.forEach(sn => { const d=wp.distanceTo(sn); if(d<minD){minD=d;near=sn;} });
  return [wp, near] as [THREE.Vector3, THREE.Vector3];
});

// Connection line positions (static pairs, Float32Array)
const CONN_POSITIONS = (() => {
  const arr = new Float32Array(CONN_PAIRS.length * 6);
  CONN_PAIRS.forEach(([a,b],i) => {
    arr[i*6]  =a.x; arr[i*6+1]=a.y; arr[i*6+2]=a.z;
    arr[i*6+3]=b.x; arr[i*6+4]=b.y; arr[i*6+5]=b.z;
  });
  return arr;
})();

// ── Data particles (upward flow, always visible) ───────
const N_PART = 160;
const [PART_INIT_POS, PART_SPD] = (() => {
  const pos = new Float32Array(N_PART * 3);
  const spd = new Float32Array(N_PART);
  for (let i=0; i<N_PART; i++) {
    pos[i*3]   = (Math.random()-0.5)*BW*0.85;
    pos[i*3+1] = Math.random()*NF*FH;
    pos[i*3+2] = (Math.random()-0.5)*BD*0.85;
    spd[i]     = 0.02 + Math.random()*0.025;
  }
  return [pos, spd];
})();

function DataParticles() {
  const ref = useRef<THREE.Points>(null!);
  // Own copy of positions so we can mutate
  const pos = useMemo(() => new Float32Array(PART_INIT_POS), []);
  const maxH = NF * FH + 1;
  useFrame(() => {
    if (!ref.current) return;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i=0; i<N_PART; i++) {
      arr[i*3+1] += PART_SPD[i];
      if (arr[i*3+1] > maxH) {
        arr[i*3+1] = -0.5;
        arr[i*3]   = (Math.random()-0.5)*BW*0.85;
        arr[i*3+2] = (Math.random()-0.5)*BD*0.85;
      }
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={pos} count={N_PART} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#00FF66" size={0.08} transparent opacity={0.6} sizeAttenuation
        blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

// ── Single inner scene — all phase logic in one useFrame ─
function S2Inner({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();

  // Pre-computed geometry (once each)
  const slabEdge = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW,0.2,BD)), []);
  const colEdge  = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.45,FH,0.45)), []);
  const ringGeo  = useMemo(() => new THREE.RingGeometry(1.0,1.07,64), []);

  // Dynamic materials (opacity/emissive mutated in useFrame)
  const mSlab = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#8AABCC', transparent:true, opacity:0.0, depthWrite:false, side:THREE.DoubleSide, roughness:0.8,
  }), []);
  const mCol = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#5A8FC0', emissive:'#1A3A60', emissiveIntensity:0.0, metalness:0.85, roughness:0.25,
  }), []);
  const mBeam = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#FF6B00', emissive:'#CC3300', emissiveIntensity:0.0, metalness:0.6, roughness:0.4,
  }), []);
  const mSensor = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#00FF66', emissive:'#00FF66', emissiveIntensity:0.0, transparent:true, opacity:0.0, roughness:0.3,
  }), []);
  const mWorkers = useMemo(() => WORKER_DEF.map((_, i) => new THREE.MeshStandardMaterial({
    color: i%2===0 ? '#FF6B00' : '#F7F4EF',
    emissive: i%2===0 ? '#441100' : '#203040',
    emissiveIntensity: 0.4,
    transparent:true, opacity:0.0,
  })), []);
  const mConn = useMemo(() => new THREE.LineBasicMaterial({ color:'#00FF66', transparent:true, opacity:0.0 }), []);
  const mWifi = useMemo(() => Array.from({length:7}, (_,i) => new THREE.MeshBasicMaterial({
    color: i%2===0?'#00FF66':'#00D4FF', transparent:true, opacity:0.45, side:THREE.DoubleSide,
  })), []);

  // Refs for groups needing per-frame scale updates
  const wifiGroupRef = useRef<THREE.Group>(null!);
  const camVec = useRef(new THREE.Vector3(22,16,22));

  // ease-out for entering elements (design-eng: elements entering = ease-out)
  const easeOut = (t: number) => 1 - Math.pow(1-t, 2.5);

  useFrame(({ clock }) => {
    const p = progress.current;
    const t = clock.getElapsedTime();

    // Camera follows arc path with lerp follow-through (principle 4)
    CAM_PATH.getPoint(Math.max(0, Math.min(1, p)), camVec.current);
    camera.position.lerp(camVec.current, 0.038);
    camera.lookAt(0, NF*FH*0.42, 0);

    // ── Phase progress values ────────────────────────
    const bP  = easeOut(Math.min(1, p/0.25));                    // building 0-0.25
    const sP  = easeOut(Math.max(0, Math.min(1,(p-0.25)/0.25))); // sensors 0.25-0.5
    const wkP = easeOut(Math.max(0, Math.min(1,(p-0.50)/0.25))); // workers 0.5-0.75
    const rfP = easeOut(Math.max(0, Math.min(1,(p-0.75)/0.25))); // ruview 0.75-1.0
    const pulse = 0.65 + 0.35 * Math.abs(Math.sin(t * 1.8));

    // Phase 0: building materializes
    mSlab.opacity = bP * 0.2;
    mCol.emissiveIntensity  = bP * 0.7;
    mBeam.emissiveIntensity = bP * 0.5;

    // Phase 1: sensors — large, brilliant, impossible to miss
    mSensor.opacity = Math.min(0.95, sP * 1.1);
    mSensor.emissiveIntensity = sP * pulse * 5.0;

    // Phase 2: workers appear (stagger 40ms — design-eng FinObra rule)
    mWorkers.forEach((mat, i) => {
      const stagger = Math.max(0, Math.min(1, (wkP*7 - i*0.4)));
      mat.opacity = easeOut(stagger);
    });
    mConn.opacity = wkP * 0.65;

    // Phase 3: WiFi rings expand (scale from 0.85 = nothing appears from nothing — design-eng)
    if (wifiGroupRef.current) {
      wifiGroupRef.current.children.forEach((child, i) => {
        const ph = ((t*0.35 + i/7) % 1);
        child.scale.setScalar((0.1 + ph*15) * rfP);
        mWifi[i].opacity = Math.max(0, (1-ph)*0.75*rfP);
      });
    }
  });

  return (
    <>
      <color attach="background" args={['#001020']} />
      <fog attach="fog" args={['#001020',28,90]} />
      <ambientLight intensity={1.1} color="#5070A0" />
      <directionalLight position={[10,20,10]} intensity={2.2} color="#E0D8C8" />
      <directionalLight position={[-8,6,-8]} intensity={0.8} color="#FF8040" />
      <directionalLight position={[0,-5,10]} intensity={0.35} color="#4080C0" />
      <pointLight position={[0,NF*FH*0.5,0]} intensity={1.2} color="#4060C0" distance={20} decay={2} />

      <gridHelper args={[24,18,'#441A00','#220D00']} position={[0,-0.05,0]} />

      {/* ── Building ──────────────────────────────── */}
      {Array.from({length:NF}, (_,f) => (
        <group key={f} position={[0, f*FH, 0]}>
          <mesh material={mSlab} position={[0,0.1,0]}><boxGeometry args={[BW,0.2,BD]} /></mesh>
          <lineSegments geometry={slabEdge} position={[0,0.1,0]}>
            <lineBasicMaterial color="#FF6B00" transparent opacity={0.9} />
          </lineSegments>
          {COL_LAYOUT.map(([xr,zr],ci) => {
            const z=(zr===0?-1:1)*BD*0.5;
            return (
              <group key={ci} position={[xr,0,z]}>
                <mesh material={mCol}><boxGeometry args={[0.45,FH,0.45]} /></mesh>
                <lineSegments geometry={colEdge}><lineBasicMaterial color="#4A9AFF" transparent opacity={0.85} /></lineSegments>
              </group>
            );
          })}
          {([-BD/2+0.2, BD/2-0.2] as number[]).map((bz,bi) => (
            <mesh key={bi} material={mBeam} position={[0,FH*0.5,bz]}>
              <boxGeometry args={[BW,0.16,0.16]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ── Sensor nodes ──────────────────────────── */}
      {SENSOR_NODES.map((pos,i) => (
        <group key={i} position={pos.toArray() as [number,number,number]}>
          <mesh material={mSensor}><sphereGeometry args={[0.52,16,16]} /></mesh>
          {/* Coverage radius glow ring */}
          <mesh material={mSensor} rotation={[-Math.PI/2,0,0]}>
            <ringGeometry args={[3.8,4.1,64]} />
          </mesh>
        </group>
      ))}

      {/* ── Workers ───────────────────────────────── */}
      {WORKER_DEF.map(([x,fl,z],i) => {
        const mat = mWorkers[i];
        const y = fl*FH+0.85;
        return (
          <group key={i} position={[x,y,z]}>
            {/* Head */}
            <mesh material={mat} position={[0,0.14,0]}><sphereGeometry args={[0.12,8,8]} /></mesh>
            {/* Body — tapered (principle: organic, not robotic) */}
            <mesh material={mat} position={[0,-0.18,0]}><cylinderGeometry args={[0.06,0.09,0.52,8]} /></mesh>
            {/* Arms */}
            <mesh material={mat} position={[-0.17,-0.1,0]} rotation={[0,0,0.55]}><cylinderGeometry args={[0.035,0.045,0.3,6]} /></mesh>
            <mesh material={mat} position={[0.17,-0.1,0]} rotation={[0,0,-0.55]}><cylinderGeometry args={[0.035,0.045,0.3,6]} /></mesh>
            {/* Legs — slight spread */}
            <mesh material={mat} position={[-0.1,-0.58,0]} rotation={[0,0,0.08]}><cylinderGeometry args={[0.05,0.04,0.42,6]} /></mesh>
            <mesh material={mat} position={[0.1,-0.58,0]} rotation={[0,0,-0.08]}><cylinderGeometry args={[0.05,0.04,0.42,6]} /></mesh>
          </group>
        );
      })}

      {/* ── Worker → Sensor connection lines ───────── */}
      <lineSegments material={mConn}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={CONN_POSITIONS} count={CONN_PAIRS.length*2} itemSize={3} />
        </bufferGeometry>
      </lineSegments>

      {/* ── WiFi rings (phase 3) ───────────────────── */}
      <group ref={wifiGroupRef} rotation={[-Math.PI/2,0,0]} position={[0,1.5,0]}>
        {Array.from({length:7}, (_,i) => (
          <mesh key={i} geometry={ringGeo} material={mWifi[i]} />
        ))}
      </group>

      {/* ── Data particles — always present ───────── */}
      <DataParticles />
    </>
  );
}

function S2Scene({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <Canvas camera={{ position:[22,16,22], fov:52 }} style={{ width:'100%', height:'100%' }} gl={{ antialias:true }}>
      <S2Inner progress={progress} />
    </Canvas>
  );
}

// ── Phase HUD — brief label flash on phase change ──────
const PHASE_HUD_LABELS = ['01 · LA OBRA','02 · SENSORES','03 · CONEXIONES','04 · VIGILANCIA'];

function PhaseHUD({ progress }: { progress: React.MutableRefObject<number> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const prevPhase = useRef(-1);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      const ph = Math.min(3, Math.floor(progress.current * 4));
      if (ph !== prevPhase.current) {
        prevPhase.current = ph;
        if (labelRef.current) labelRef.current.textContent = PHASE_HUD_LABELS[ph];
        if (wrapRef.current) {
          wrapRef.current.style.opacity = '1';
          wrapRef.current.style.transform = 'translateY(0)';
          setTimeout(() => {
            if (wrapRef.current) {
              wrapRef.current.style.opacity = '0';
              wrapRef.current.style.transform = 'translateY(-6px)';
            }
          }, 2200);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <div ref={wrapRef} style={{
      position:'absolute', top:'0.8rem', left:'0.8rem',
      pointerEvents:'none',
      opacity:0,
      transform:'translateY(-6px)',
      transition:'opacity 0.25s ease-out, transform 0.25s ease-out',
      background:'rgba(1,10,24,0.82)',
      border:`1px solid ${C.orange}`,
      padding:'0.35rem 0.65rem',
    }}>
      <div ref={labelRef} style={{
        fontFamily:"'JetBrains Mono',monospace",
        fontSize:'0.7rem',
        fontWeight:700,
        color:C.orange,
        letterSpacing:'0.14em',
      }}>01 · LA OBRA</div>
    </div>
  );
}

// ── Phase indicator (RAF, no re-renders) ───────────────
const PHASE_LABELS = ['01 · LA OBRA','02 · SENSORES','03 · CONEXIONES','04 · VIGILANCIA'];
const PHASE_MSGS = [
  'Estructura de hormigón y acero — trazada en tiempo real.',
  'La malla de sensores RF cubre cada metro cuadrado.',
  'Cada trabajador conectado a la red. Sin excepciones.',
  'CERO PUNTOS CIEGOS · EVERY WORKER · EVERY HOUR · EVERY PESO',
];

function PhaseIndicator({ progress }: { progress: React.MutableRefObject<number> }) {
  const spanRefs = [useRef<HTMLSpanElement>(null),useRef<HTMLSpanElement>(null),useRef<HTMLSpanElement>(null),useRef<HTMLSpanElement>(null)];
  const msgRef = useRef<HTMLDivElement>(null);
  const prevPhase = useRef(-1);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      const ph = Math.min(3, Math.floor(progress.current * 4));
      spanRefs.forEach((r,i) => {
        if (!r.current) return;
        r.current.style.color    = i===ph ? C.orange : C.muted;
        r.current.style.fontWeight = i===ph ? '700' : '400';
        r.current.style.borderBottom = i===ph ? `2px solid ${C.orange}` : '2px solid transparent';
      });
      if (msgRef.current && ph !== prevPhase.current) {
        prevPhase.current = ph;
        msgRef.current.style.opacity = '0';
        setTimeout(() => {
          if (msgRef.current) {
            msgRef.current.textContent = PHASE_MSGS[ph];
            msgRef.current.style.opacity = '1';
          }
        }, 150);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <div style={{ borderTop:`1px solid ${C.blue}`, background:'#010810', padding:'0.55rem 1.5rem', display:'flex', flexDirection:'column', gap:'0.35rem' }}>
      <div style={{ display:'flex', gap:'1.5rem', overflowX:'auto' }}>
        {PHASE_LABELS.map((label,i) => (
          <span key={i} ref={spanRefs[i]} style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:'0.6rem',
            letterSpacing:'0.1em', color:C.muted, cursor:'default',
            paddingBottom:'0.15rem', borderBottom:'2px solid transparent',
            whiteSpace:'nowrap', transition:'color 0.2s',
          }}>
            {label}
          </span>
        ))}
      </div>
      <div ref={msgRef} style={{
        fontFamily:"'JetBrains Mono',monospace", fontSize:'0.6rem',
        color:'rgba(247,244,239,0.5)', letterSpacing:'0.06em',
        transition:'opacity 0.3s ease-out',
      }}>
        {PHASE_MSGS[0]}
      </div>
    </div>
  );
}

// ── RuView metrics strip (phase 3) — now bottom strip, responsive ──
function S2Metrics({ progress }: { progress: React.MutableRefObject<number> }) {
  const [m, setM] = useState({ hr:72, resp:15, conf:94, persons:1 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setM({
        hr:   Math.round(70 + Math.sin(Date.now()/1500)*5 + Math.random()*3),
        resp: Math.round(14 + Math.sin(Date.now()/3200)*2),
        conf: Math.round(90 + Math.random()*8),
        persons: Math.round(1 + progress.current * 3),
      });
    }, 750);
    // Show/hide based on phase
    let raf: number;
    const tick = () => {
      const ph = Math.min(3, Math.floor(progress.current * 4));
      if (containerRef.current) {
        containerRef.current.style.opacity = ph >= 3 ? '1' : '0';
        containerRef.current.style.transform = ph >= 3 ? 'translateY(0)' : 'translateY(8px)';
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { clearInterval(id); cancelAnimationFrame(raf); };
  }, [progress]);

  const rows: [string,string,string][] = [
    ['HEART RATE', `${m.hr} bpm`, C.orange],
    ['RESPIRATION', `${m.resp} rpm`, C.cyan],
    ['CONFIDENCE', `${m.conf}%`, C.green],
    ['PERSONS', `${m.persons}`, C.cream],
  ];

  return (
    <div ref={containerRef} style={{
      position:'absolute', bottom:6, left:'50%', transform:'translateX(-50%)',
      background:'rgba(0,10,22,0.94)',
      border:`1px solid rgba(0,255,102,0.4)`,
      display:'flex', gap:'0',
      opacity:0, transition:'opacity 0.4s ease-out, transform 0.4s ease-out',
      fontFamily:"'JetBrains Mono',monospace",
      fontSize:'0.58rem',
      backdropFilter:'blur(4px)',
      pointerEvents:'none',
      maxWidth:'calc(100% - 3rem)',
    }}>
      <div style={{ borderRight:`1px solid ${C.blue}`, padding:'0.5rem 0.8rem', display:'flex', alignItems:'center', gap:'0.4rem', flexShrink:0 }}>
        <span style={{ width:5, height:5, background:C.green, borderRadius:'50%', boxShadow:`0 0 5px ${C.green}`, display:'inline-block' }} />
        <span style={{ color:C.green, fontWeight:700, letterSpacing:'0.15em', fontSize:'0.54rem' }}>RUVIEW</span>
      </div>
      {rows.map(([label, value, color]) => (
        <div key={label} style={{ padding:'0.45rem 0.75rem', borderRight:`1px solid ${C.blue}` }}>
          <div style={{ color:C.muted, fontSize:'0.5rem', letterSpacing:'0.12em', marginBottom:'0.1rem' }}>{label}</div>
          <div style={{ color, fontWeight:700, fontSize:'0.7rem' }}>{value}</div>
        </div>
      ))}
      <div style={{ padding:'0.45rem 0.75rem', display:'flex', alignItems:'center' }}>
        <span style={{ color:C.muted, fontSize:'0.5rem', letterSpacing:'0.08em' }}>NO CAMERA · NO PRIVACY</span>
      </div>
    </div>
  );
}

// ── Canvas 2D signal overlay (always running) ──────────
// (Bezier data-flow visible through 3D scene via pointer-events:none)

// ═══════════════════════════════════════════════════════
//  SESSION 2 — Main export
// ═══════════════════════════════════════════════════════
export default function Session2() {
  const progress = useAutoProgress(18);

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, background:C.void, color:C.cream, fontFamily:"'JetBrains Mono',monospace" }}>
      {/* Compact single-row header */}
      <div style={{
        borderBottom:`1px solid ${C.blue}`,
        padding:'0.4rem 1rem',
        display:'flex',
        alignItems:'center',
        gap:'0.6rem',
        flexShrink:0,
        background:'#010A18',
      }}>
        <div style={{ fontFamily:"'Inter Tight',sans-serif", fontWeight:900, fontStyle:'italic', fontSize:'0.9rem', letterSpacing:'-0.02em', whiteSpace:'nowrap' }}>
          FIN<span style={{ color:C.orange }}>//</span>OBRA
        </div>
        <div style={{ width:1, height:12, background:C.blue, flexShrink:0 }} />
        <div style={{ fontSize:'0.54rem', letterSpacing:'0.14em', color:C.orange, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          05 · SIN PUNTOS CIEGOS
        </div>
        <div style={{ fontSize:'0.48rem', color:C.muted, letterSpacing:'0.08em', whiteSpace:'nowrap' }}>AUTO · 18s</div>
      </div>

      {/* Main 3D viewport — fills all remaining space */}
      <div style={{ flex:1, position:'relative', minHeight:0, overflow:'hidden' }}>
        <S2Scene progress={progress} />
        <PhaseHUD progress={progress} />
        <S2Metrics progress={progress} />
        <ProgressBar progress={progress} />
      </div>

      {/* Phase indicator */}
      <PhaseIndicator progress={progress} />
    </div>
  );
}
