import React, { useRef, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════════════════
//  SHARED STATE — module-level (zero React re-renders in useFrame)
// ═══════════════════════════════════════════════════════════
const scroll = { v: 0 };   // 0→1  — SCROLL-CONTROLLED via ScrollTrigger scrub

// ═══════════════════════════════════════════════════════════
//  CAMERA PATH — CatmullRom spline through the building
//  Exterior overview → ground floor entry → fly up floor by floor
// ═══════════════════════════════════════════════════════════
const CAM_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3( 22, 13, 26),  // 0.00 — exterior 3/4 overview
  new THREE.Vector3( 14,  8, 18),  // 0.14
  new THREE.Vector3(  7,  4, 12),  // 0.29
  new THREE.Vector3(  2,  3,  8),  // 0.43 — approaching ground entry
  new THREE.Vector3(  0,  3.5,5),  // 0.57 — inside ground floor
  new THREE.Vector3( -1,  8,  4),  // 0.71 — L1 → L2 ascending
  new THREE.Vector3(  0, 12.5,3),  // 0.86 — L2 → L3 interior
  new THREE.Vector3(  3, 18,  7),  // 1.00 — aerial, all floors visible
]);

const LOOK_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(  0, 9,  0),
  new THREE.Vector3(  0, 6,  0),
  new THREE.Vector3(  0, 4,  0),
  new THREE.Vector3(  0, 3,  0),
  new THREE.Vector3(  0, 5,  0),
  new THREE.Vector3(  0, 8,  0),
  new THREE.Vector3(  0, 11, 0),
  new THREE.Vector3(  0, 12, 0),
]);

// ═══════════════════════════════════════════════════════════
//  BUILDING CONSTANTS
// ═══════════════════════════════════════════════════════════
const FLOOR_H = 4.2;
const N_FLOORS = 4;
const BW = 11.5;   // building width  (X)
const BD = 8.0;    // building depth  (Z)

// I-beam column grid positions [x, z]
const COL_POS: [number, number][] = [
  [-4.8, -3.4], [ 4.8, -3.4], [-4.8,  3.4], [ 4.8,  3.4],  // corners
  [ 0,   -3.4], [ 0,   3.4],  [-4.8,  0],   [ 4.8,  0],    // mids
];

// Workers: [x, y, z, scrollThreshold]
// Staggered 40ms (0.004 scroll units) apart — Emil Kowalski principle
const WORKERS: [number, number, number, number][] = [
  // Floor 0 — cimientos y colado (appear scroll 0.20–0.36)
  [-2.8, 0.5, -1.6, 0.20], [-0.8, 0.5,  0.8, 0.24],
  [ 2.2, 0.5, -1.0, 0.28], [ 1.0, 0.5,  2.0, 0.32],
  // Floor 1 — estructura y encofrado (0.48–0.58)
  [-3.2, 4.7,  0.2, 0.48], [ 0.8, 4.7, -1.8, 0.52],
  [ 2.6, 4.7,  1.2, 0.56],
  // Floor 2 — armado y nómina (0.68–0.77)
  [-1.8, 8.9,  1.2, 0.68], [ 1.8, 8.9, -1.6, 0.72],
  [ 0.2, 8.9,  2.2, 0.76],
  // Floor 3 — acabados y coordinación (0.84–0.90)
  [-2.2,13.1, -0.8, 0.84], [ 1.2,13.1,  0.8, 0.88],
];

// ═══════════════════════════════════════════════════════════
//  STEEL I-BEAM COLUMN
// ═══════════════════════════════════════════════════════════
function Column({ x, z }: { x: number; z: number }) {
  const h = FLOOR_H * N_FLOORS + 0.4;
  const cy = h / 2;
  const m = { color: '#162840', metalness: 0.88, roughness: 0.14 };
  return (
    <group position={[x, cy, z]}>
      <mesh>                                      {/* web */}
        <boxGeometry args={[0.1, h, 0.5]} />
        <meshStandardMaterial {...m} />
      </mesh>
      <mesh position={[0,  h / 2, 0]}>            {/* top flange */}
        <boxGeometry args={[0.52, 0.1, 0.52]} />
        <meshStandardMaterial {...m} />
      </mesh>
      <mesh position={[0, -h / 2, 0]}>            {/* bottom flange */}
        <boxGeometry args={[0.52, 0.1, 0.52]} />
        <meshStandardMaterial {...m} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  CONCRETE FLOOR SLAB
// ═══════════════════════════════════════════════════════════
function Slab({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 0]}>
      <boxGeometry args={[BW, 0.24, BD]} />
      <meshStandardMaterial
        color="#6E7F8D"
        roughness={0.95}
        metalness={0.03}
        transparent
        opacity={0.80}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// ═══════════════════════════════════════════════════════════
//  REBAR GRID — visible through slabs
// ═══════════════════════════════════════════════════════════
function Rebar({ y }: { y: number }) {
  const bars: JSX.Element[] = [];
  const m = { color: '#2A4A70', metalness: 0.65, roughness: 0.35 };
  for (let i = -5; i <= 5; i += 1.6) {
    bars.push(
      <mesh key={`x${i}`} position={[i, y + 0.18, 0]}>
        <boxGeometry args={[0.045, 0.045, BD - 0.6]} />
        <meshStandardMaterial {...m} />
      </mesh>,
      <mesh key={`z${i}`} position={[0, y + 0.18, i * 0.65]}>
        <boxGeometry args={[BW - 0.6, 0.045, 0.045]} />
        <meshStandardMaterial {...m} />
      </mesh>,
    );
  }
  return <>{bars}</>;
}

// ═══════════════════════════════════════════════════════════
//  GHOST WALLS — intra-muro enclosure feel (barely opaque)
// ═══════════════════════════════════════════════════════════
function GhostWalls({ floor }: { floor: number }) {
  const y  = floor * FLOOR_H + FLOOR_H / 2;
  const common = { transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, color: '#0A1828' as string };
  return (
    <group>
      <mesh position={[0, y, -BD / 2]}>
        <planeGeometry args={[BW, FLOOR_H]} />
        <meshStandardMaterial {...common} />
      </mesh>
      <mesh position={[0, y,  BD / 2]}>
        <planeGeometry args={[BW, FLOOR_H]} />
        <meshStandardMaterial {...common} />
      </mesh>
      <mesh position={[-BW / 2, y, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[BD, FLOOR_H]} />
        <meshStandardMaterial {...common} />
      </mesh>
      <mesh position={[ BW / 2, y, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[BD, FLOOR_H]} />
        <meshStandardMaterial {...common} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  WORKER FIGURE — PERSISTENT idle, SCROLL-CONTROLLED appearance
// ═══════════════════════════════════════════════════════════
function Worker({ x, y, z, threshold }: { x:number; y:number; z:number; threshold:number }) {
  const grp = useRef<THREE.Group>(null!);
  const sc  = useRef(0);        // current scale (animated)
  const ph  = useRef(Math.random() * Math.PI * 2);  // phase for idle sway

  useFrame(({ clock }) => {
    if (!grp.current) return;
    // SCROLL-CONTROLLED: ease-out-cubic pop-in, 40ms stagger already in threshold value
    const raw    = Math.max(0, Math.min((scroll.v - threshold) / 0.07, 1));
    const target = 1 - Math.pow(1 - raw, 3);
    sc.current  += (target - sc.current) * 0.14;
    grp.current.scale.setScalar(sc.current * 0.75);

    // PERSISTENT: subtle idle sway when visible
    if (sc.current > 0.05) {
      grp.current.rotation.y = Math.sin(clock.elapsedTime * 0.9 + ph.current) * 0.09;
    }
  });

  return (
    <group ref={grp} position={[x, y, z]} scale={0}>
      {/* Legs */}
      <mesh position={[-0.09, 0.2, 0]}>
        <cylinderGeometry args={[0.065, 0.055, 0.56, 7]} />
        <meshStandardMaterial color="#162840" roughness={0.8} />
      </mesh>
      <mesh position={[ 0.09, 0.2, 0]}>
        <cylinderGeometry args={[0.065, 0.055, 0.56, 7]} />
        <meshStandardMaterial color="#162840" roughness={0.8} />
      </mesh>
      {/* Safety-vest body */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.17, 0.135, 0.74, 8]} />
        <meshStandardMaterial color="#FF6B00" roughness={0.62} metalness={0} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.24, 0]}>
        <sphereGeometry args={[0.145, 8, 6]} />
        <meshStandardMaterial color="#C8956C" roughness={0.85} />
      </mesh>
      {/* Hard hat */}
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.2, 0.145, 0.1, 8]} />
        <meshStandardMaterial color="#FF6B00" roughness={0.55} />
      </mesh>
      {/* Edge-node telemetry dot — PERSISTENT green glow */}
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.04, 6, 4]} />
        <meshStandardMaterial color="#00FF66" emissive="#00FF66" emissiveIntensity={4} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  DATA PARTICLE FLOW — PERSISTENT upward stream
//  Represents WiFi sensing packets flowing edge → cloud
// ═══════════════════════════════════════════════════════════
const PARTICLE_N = 260;

function DataParticles() {
  const pts = useRef<THREE.Points>(null!);
  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_N * 3);
    const spd = new Float32Array(PARTICLE_N);
    const ph  = new Float32Array(PARTICLE_N);
    for (let i = 0; i < PARTICLE_N; i++) {
      pos[i*3  ] = (Math.random() - 0.5) * (BW + 3);
      pos[i*3+1] = Math.random() * (FLOOR_H * N_FLOORS + 5) - 2;
      pos[i*3+2] = (Math.random() - 0.5) * (BD + 3);
      spd[i] = 0.013 + Math.random() * 0.024;
      ph[i]  = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: ph };
  }, []);

  useFrame(({ clock }) => {
    if (!pts.current) return;
    const pos = pts.current.geometry.attributes.position.array as Float32Array;
    const t   = clock.elapsedTime;
    for (let i = 0; i < PARTICLE_N; i++) {
      // PERSISTENT: vertical rise
      pos[i*3+1] += spd[i];
      // PERSISTENT: gentle arc motion (data packets travel curves)
      pos[i*3  ] += Math.sin(t * 0.5 + ph[i]) * 0.004;
      pos[i*3+2] += Math.cos(t * 0.35 + ph[i] * 1.4) * 0.004;
      // Loop
      if (pos[i*3+1] > FLOOR_H * N_FLOORS + 6) {
        pos[i*3+1] = -2;
        pos[i*3  ] = (Math.random() - 0.5) * (BW + 3);
        pos[i*3+2] = (Math.random() - 0.5) * (BD + 3);
      }
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#00FF66"
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ═══════════════════════════════════════════════════════════
//  NETWORK CONNECTION LINES — workers → edge columns
//  SCROLL-CONTROLLED: appear when camera enters the building
// ═══════════════════════════════════════════════════════════
function NetworkLines() {
  const lines = useRef<THREE.LineSegments>(null!);
  const opRef = useRef(0);

  const segPositions = useMemo(() => {
    const pts: number[] = [];
    WORKERS.forEach(([wx, wy, wz]) => {
      let minD = Infinity, nx = 0, nz = 0;
      COL_POS.forEach(([cx, cz]) => {
        const d = Math.hypot(wx - cx, wz - cz);
        if (d < minD) { minD = d; nx = cx; nz = cz; }
      });
      pts.push(wx, wy + 1.62, wz);      // worker antenna
      pts.push(nx, wy + 2.8,  nz);      // column hub (edge node)
    });
    return new Float32Array(pts);
  }, []);

  useFrame(() => {
    if (!lines.current) return;
    // SCROLL-CONTROLLED: fade in as camera enters the building (scroll > 0.42)
    const raw    = Math.max(0, Math.min((scroll.v - 0.42) / 0.16, 1));
    const target = 1 - Math.pow(1 - raw, 3);
    opRef.current += (target - opRef.current) * 0.07;
    (lines.current.material as THREE.LineBasicMaterial).opacity = opRef.current * 0.55;
  });

  return (
    <lineSegments ref={lines}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[segPositions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#00FF66" transparent opacity={0} linewidth={1} />
    </lineSegments>
  );
}

// ═══════════════════════════════════════════════════════════
//  EDGE NODE CUBES — small orange cubes at column bases
//  Represent Raspberry Pi edge devices
// ═══════════════════════════════════════════════════════════
function EdgeNodes() {
  const opRef = useRef(0);
  const grps  = useRef<THREE.Group[]>([]);
  const t0    = useRef(0);

  useFrame(({ clock }) => {
    t0.current = clock.elapsedTime;
    // SCROLL-CONTROLLED: appear early
    const raw    = Math.max(0, Math.min((scroll.v - 0.05) / 0.12, 1));
    const target = 1 - Math.pow(1 - raw, 3);
    opRef.current += (target - opRef.current) * 0.1;
    grps.current.forEach((g, i) => {
      if (!g) return;
      g.scale.setScalar(opRef.current);
      // PERSISTENT: gentle pulse
      const pulse = 0.95 + 0.05 * Math.sin(t0.current * 2.5 + i * 0.8);
      g.scale.multiplyScalar(pulse);
    });
  });

  return (
    <>
      {COL_POS.map(([x, z], i) => (
        <group
          key={i}
          ref={el => { if (el) grps.current[i] = el; }}
          position={[x, 0.15, z]}
          scale={0}
        >
          <mesh>
            <boxGeometry args={[0.28, 0.18, 0.2]} />
            <meshStandardMaterial color="#FF6B00" emissive="#FF4400" emissiveIntensity={0.4} roughness={0.5} />
          </mesh>
          {/* Status LED */}
          <mesh position={[0.1, 0.12, 0.1]}>
            <sphereGeometry args={[0.03, 5, 4]} />
            <meshStandardMaterial color="#00FF66" emissive="#00FF66" emissiveIntensity={3} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// ═══════════════════════════════════════════════════════════
//  CAMERA CONTROLLER — smooth lerp along scroll-driven path
// ═══════════════════════════════════════════════════════════
function ScrollCamera() {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, 9, 0));
  const _camPt     = useRef(new THREE.Vector3());
  const _lookPt    = useRef(new THREE.Vector3());

  useFrame(() => {
    CAM_PATH.getPoint(scroll.v,  _camPt.current);
    LOOK_PATH.getPoint(scroll.v, _lookPt.current);

    // Heavy camera feel — slow lerp, communicates mass
    camera.position.lerp(_camPt.current,  0.052);
    lookTarget.current.lerp(_lookPt.current, 0.065);
    camera.lookAt(lookTarget.current);
  });
  return null;
}

// ═══════════════════════════════════════════════════════════
//  FULL SCENE
// ═══════════════════════════════════════════════════════════
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.38} color="#304060" />
      <directionalLight position={[12, 22, 12]}  intensity={1.7} color="#EDE8E0" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-10, 8, -10]} intensity={0.5} color="#FF8030" />
      {[2, 6, 10, 14].map(y => (
        <pointLight key={y} position={[0, y, 0]} intensity={0.35} color="#2A4A70" distance={18} />
      ))}

      {/* Building skeleton */}
      {COL_POS.map(([x, z], i) => <Column key={i} x={x} z={z} />)}
      {Array.from({ length: N_FLOORS + 1 }).map((_, i) => (
        <React.Fragment key={i}>
          <Slab y={i * FLOOR_H} />
          {i < N_FLOORS && <Rebar y={i * FLOOR_H} />}
        </React.Fragment>
      ))}
      {Array.from({ length: N_FLOORS }).map((_, i) => (
        <GhostWalls key={i} floor={i} />
      ))}

      {/* PERSISTENT: data packets + edge nodes */}
      <DataParticles />
      <EdgeNodes />

      {/* SCROLL-CONTROLLED: workers appear floor by floor */}
      {WORKERS.map(([x, y, z, thr], i) => (
        <Worker key={i} x={x} y={y} z={z} threshold={thr} />
      ))}

      {/* SCROLL-CONTROLLED: network lines appear on entry */}
      <NetworkLines />

      {/* Scroll-driven camera */}
      <ScrollCamera />
    </>
  );
}

// ═══════════════════════════════════════════════════════════
//  SCROLL PHASE TEXT — DOM-mutated directly (no React re-renders)
// ═══════════════════════════════════════════════════════════
const PHASES = [
  { to: 0.22, title: 'CONTROL TOTAL',        sub: 'Cada trabajador · Cada hora · Cada peso — observado' },
  { to: 0.52, title: 'PLANTA BAJA',           sub: 'Cimientos · Colado · Registro biométrico en tiempo real' },
  { to: 0.78, title: 'ESTRUCTURA ACTIVA',     sub: 'Encofrado · Armado · Nómina automática por piso' },
  { to: 1.01, title: 'COBERTURA TOTAL',       sub: '847 trabajadores · 0 multas · 100% compliance IMSS' },
];
const FLOOR_LABELS = ['PB', 'P1', 'P2', 'P3'];
function resolvePhase(p: number) {
  return PHASES.find(ph => p <= ph.to) ?? PHASES[PHASES.length - 1];
}

// ═══════════════════════════════════════════════════════════
//  HERO — MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export default function Hero() {
  const wrapRef    = useRef<HTMLDivElement>(null);
  const titleRef   = useRef<HTMLSpanElement>(null);
  const subRef     = useRef<HTMLSpanElement>(null);
  const barRef     = useRef<HTMLDivElement>(null);
  const floorRef   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top top',
        end: '+=300%',          // 4× viewport height total scroll for this section
        pin: true,
        pinSpacing: true,
        scrub: 2,               // heavy scrub = cinematic weight
        onUpdate(self) {
          scroll.v = self.progress;

          // Mutate DOM directly — keeps Three.js scene from re-rendering
          const ph = resolvePhase(self.progress);
          if (titleRef.current) titleRef.current.textContent = ph.title;
          if (subRef.current)   subRef.current.textContent   = ph.sub;
          if (barRef.current)   barRef.current.style.height  = `${self.progress * 100}%`;
          const floor = Math.min(3, Math.floor(self.progress * 4));
          if (floorRef.current) floorRef.current.textContent = FLOOR_LABELS[floor];
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={wrapRef}
      style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', background: '#000E1C' }}
    >
      {/* ── 3D Canvas ──────────────────────────────────────── */}
      <Canvas
        camera={{ position: [22, 13, 26], fov: 50 }}
        gl={{ antialias: true, alpha: false }}
        shadows
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* ── Bottom vignette for text legibility ──────────── */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '62%',
        background: 'linear-gradient(to top, rgba(0,14,28,0.97) 0%, rgba(0,14,28,0.65) 45%, transparent 100%)',
        pointerEvents: 'none', zIndex: 2,
      }} />

      {/* ── Text overlay ──────────────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10,
        padding: '0 max(1.5rem, calc(50% - 38rem)) 3.5rem',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
          style={{ marginBottom: '0.65rem' }}
        >
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.58rem', fontWeight: 700,
            letterSpacing: '0.16em', textTransform: 'uppercase',
            color: '#FF6B00', border: '1px solid rgba(255,107,0,0.5)',
            padding: '0.2rem 0.55rem',
          }}>// CONSTRUCCIÓN · NÓMINA · COMPLIANCE · EDGE-FIRST</span>
        </motion.div>

        {/* Logo */}
        <motion.div
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 900, fontStyle: 'italic',
            fontSize: 'clamp(3.4rem, 9vw, 7.5rem)',
            letterSpacing: '-0.05em', lineHeight: 0.9,
            color: '#F7F4EF', marginBottom: '0.55rem',
          }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          FIN<span style={{ color: '#FF6B00' }}>//</span>OBRA
        </motion.div>

        {/* Dynamic phase title — mutated directly */}
        <div style={{ marginBottom: '1.4rem' }}>
          <span
            ref={titleRef}
            style={{
              display: 'block',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: 'clamp(0.8rem, 1.7vw, 1.1rem)',
              color: '#00FF66', letterSpacing: '0.14em',
              textTransform: 'uppercase', marginBottom: '0.25rem',
            }}
          >CONTROL TOTAL</span>
          <span
            ref={subRef}
            style={{
              display: 'block',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 'clamp(0.7rem, 1.2vw, 0.85rem)',
              color: '#6B7C93', lineHeight: 1.55,
            }}
          >Cada trabajador · Cada hora · Cada peso — observado</span>
        </div>

        {/* KPI row */}
        <motion.div
          style={{ display: 'flex', gap: '2.2rem', flexWrap: 'wrap', marginBottom: '1.4rem' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 1.0 }}
        >
          {[
            ['$1.2M', 'ARR Año 3'],
            ['847+',  'Trabajadores'],
            ['100%',  'Compliance IMSS'],
            ['<2 s',  'Edge sync'],
          ].map(([val, lbl]) => (
            <div key={lbl}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
                fontSize: 'clamp(1.3rem, 2.2vw, 1.85rem)',
                color: '#FF6B00', lineHeight: 1,
              }}>{val}</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.55rem', letterSpacing: '0.14em',
                color: '#6B7C93', textTransform: 'uppercase', marginTop: '0.2rem',
              }}>{lbl}</div>
            </div>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div
          style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 1.25 }}
        >
          <a
            href="#dolor"
            style={{
              border: '3px solid #FF6B00', background: '#FF6B00',
              color: '#001F3F', fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: '0.72rem',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              padding: '0.65rem 1.35rem', textDecoration: 'none', display: 'inline-block',
            }}
            onMouseEnter={e => { const t = e.currentTarget; t.style.background='#001F3F'; t.style.color='#FF6B00'; }}
            onMouseLeave={e => { const t = e.currentTarget; t.style.background='#FF6B00'; t.style.color='#001F3F'; }}
            onMouseDown={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(0.97)'; }}
            onMouseUp={e => { (e.currentTarget as HTMLElement).style.transform = ''; }}
          >Explorar →</a>
          <a href="#cta" style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.68rem', color: '#6B7C93',
            textDecoration: 'none', letterSpacing: '0.1em',
            textTransform: 'uppercase', borderBottom: '1px solid #2A4A70',
            paddingBottom: '0.08em',
          }}>Demo Gratis</a>
        </motion.div>
      </div>

      {/* ── Scroll progress rail (right edge) ─────────────── */}
      <div style={{
        position: 'absolute', right: '1.25rem', top: '5rem', bottom: '1.5rem',
        zIndex: 10, display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '0.5rem', width: '1.5rem',
      }}>
        <div ref={floorRef} style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.62rem', fontWeight: 700,
          color: '#FF6B00', letterSpacing: '0.08em',
        }}>PB</div>

        <div style={{
          flex: 1, width: '1px', background: '#162840',
          position: 'relative', overflow: 'hidden',
        }}>
          <div ref={barRef} style={{
            position: 'absolute', top: 0, left: 0, right: 0,
            height: '0%', background: '#00FF66',
          }} />
        </div>

        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.48rem', color: '#2A4A70',
          textTransform: 'uppercase', letterSpacing: '0.14em',
          writingMode: 'vertical-rl',
        }}>scroll</div>
      </div>
    </section>
  );
}
