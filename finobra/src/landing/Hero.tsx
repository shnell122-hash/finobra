import React, { useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

// Module-level — two separate tracks to avoid fighting
const build   = { v: 0 };  // 0→1 driven by auto-play tween on mount
const scrollP = { v: 0 };  // 0→1 driven by scroll, for camera/extras

// ── I-BEAM COLUMN ────────────────────────────────────────────
function IBeam({
  x, z, delay, height = 5,
}: { x: number; z: number; delay: number; height?: number }) {
  const groupRef = useRef<THREE.Group>(null!);
  const mats     = useRef<THREE.MeshStandardMaterial[]>([]);

  useFrame(() => {
    if (!groupRef.current) return;
    const raw = Math.max(0, Math.min((build.v - delay) / 0.28, 1));
    const p   = 1 - Math.pow(1 - raw, 3);
    groupRef.current.position.y = -9 + (height / 2 + 4) * p;
    mats.current.forEach(m => { if (m) m.opacity = p; });
  });

  const col = '#1A3050';
  const addMat = (el: THREE.MeshStandardMaterial | null) => { if (el && !mats.current.includes(el)) mats.current.push(el); };
  return (
    <group ref={groupRef} position={[x, -9, z]}>
      <mesh>
        <boxGeometry args={[0.12, height, 0.48]} />
        <meshStandardMaterial ref={addMat} color={col} metalness={0.88} roughness={0.12} transparent opacity={0} />
      </mesh>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[0.52, 0.1, 0.52]} />
        <meshStandardMaterial ref={addMat} color={col} metalness={0.88} roughness={0.12} transparent opacity={0} />
      </mesh>
      <mesh position={[0, -height / 2, 0]}>
        <boxGeometry args={[0.52, 0.1, 0.52]} />
        <meshStandardMaterial ref={addMat} color={col} metalness={0.88} roughness={0.12} transparent opacity={0} />
      </mesh>
    </group>
  );
}

// ── HORIZONTAL BEAM ──────────────────────────────────────────
function HBeam({ y, delay }: { y: number; delay: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    if (!ref.current) return;
    const raw = Math.max(0, Math.min((build.v - delay) / 0.22, 1));
    const p   = 1 - Math.pow(1 - raw, 3);
    ref.current.scale.x = p;
    (ref.current.material as THREE.MeshStandardMaterial).opacity = p;
  });
  return (
    <mesh ref={ref} position={[0, y, -1]} scale={[0, 1, 1]}>
      <boxGeometry args={[12, 0.07, 0.07]} />
      <meshStandardMaterial color="#FF6B00" metalness={0.5} roughness={0.3} transparent opacity={0} />
    </mesh>
  );
}

// ── DATA NODE ────────────────────────────────────────────────
function Node({ x, y, delay }: { x: number; y: number; delay: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const t   = useRef(Math.random() * Math.PI * 2);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const raw = Math.max(0, Math.min((build.v - delay) / 0.15, 1));
    const p   = 1 - Math.pow(1 - raw, 3);
    ref.current.scale.setScalar(p * 0.18);
    t.current += dt * 2.2;
    (ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + 0.5 * Math.sin(t.current);
  });
  return (
    <mesh ref={ref} position={[x, y, -0.4]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#00FF66" emissive="#00FF66" emissiveIntensity={0.5} transparent />
    </mesh>
  );
}

// ── DATA PACKET ───────────────────────────────────────────────
function Packet({ offset }: { offset: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const t   = useRef(offset);
  useFrame((_, dt) => {
    if (!ref.current) return;
    if (build.v < 0.75) { ref.current.visible = false; return; }
    ref.current.visible = true;
    t.current += dt * 0.55;
    const loop = ((t.current % 1) + 1) % 1;
    ref.current.position.x = -5.5 + loop * 11;
    ref.current.position.y = 1.8 + Math.sin(loop * Math.PI) * 0.4;
    ref.current.position.z = -0.6;
  });
  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.09, 0.09, 0.09]} />
      <meshStandardMaterial color="#FF6B00" emissive="#FF6B00" emissiveIntensity={2} />
    </mesh>
  );
}

// ── CAMERA CONTROLLER ────────────────────────────────────────
function CamController() {
  useFrame(({ camera }) => {
    const tz = 14 - scrollP.v * 4;
    const ty = 1.5 + scrollP.v * 0.5;
    camera.position.z += (tz - camera.position.z) * 0.06;
    camera.position.y += (ty - camera.position.y) * 0.06;
  });
  return null;
}

// ── SCENE ────────────────────────────────────────────────────
const COLS = [
  { x: -5.2, z: -2,   delay: 0,    h: 5   },
  { x: -3.4, z: -0.5, delay: 0.08, h: 6.5 },
  { x: -1.7, z: -2.2, delay: 0.16, h: 4.5 },
  { x:  0,   z:  0,   delay: 0.24, h: 7.2 },
  { x:  1.7, z: -1.2, delay: 0.32, h: 5.5 },
  { x:  3.4, z: -0.5, delay: 0.40, h: 6.2 },
  { x:  5.2, z: -2,   delay: 0.48, h: 4.8 },
];
const NODES = [[-4, 3.3], [0, 3.7], [4, 3.2], [-2, 1.9], [2, 1.9]] as const;

function Scene() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 10, 6]}   intensity={1.4} color="#F7F4EF" />
      <directionalLight position={[-6, 4, -4]}   intensity={0.5} color="#FF6B00" />
      <pointLight       position={[0, 5, 3]}     intensity={0.6} color="#2A4A70" />

      {COLS.map((c, i) => <IBeam key={i} x={c.x} z={c.z} delay={c.delay} height={c.h} />)}

      <HBeam y={3.3}  delay={0.58} />
      <HBeam y={1.85} delay={0.65} />
      <HBeam y={-0.6} delay={0.72} />

      {NODES.map(([x, y], i) => <Node key={i} x={x} y={y} delay={0.78 + i * 0.04} />)}

      <Packet offset={0}    />
      <Packet offset={0.33} />
      <Packet offset={0.66} />

      <CamController />
    </>
  );
}

// ── KPI BAR ───────────────────────────────────────────────────
const KPIS = [
  { val: '$1.2M', label: 'ARR Año 3' },
  { val: '847+',  label: 'Trabajadores piloto' },
  { val: '100%',  label: 'Compliance IMSS' },
  { val: '<2 s',  label: 'Sync edge→cloud' },
];

// ── MAIN HERO ─────────────────────────────────────────────────
export default function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-play: assemble the structure right after mount
    // build.v goes 0→1 over 3s with expo-like ease
    const tl = gsap.timeline({ delay: 0.4 });
    tl.to(build, { v: 1, duration: 3, ease: 'power2.inOut' });

    // Scroll-driven camera pull (doesn't block the main animation)
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5,
        onUpdate: self => { scrollP.v = self.progress; },
      });
    });

    return () => {
      tl.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section id="hero" ref={wrapRef} style={{
      position: 'relative',
      width: '100%',
      height: '100vh',
      overflow: 'hidden',
      background: '#001F3F',
      borderBottom: '3px solid #2A4A70',
    }}>
      {/* Scanline */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, height: '1px', background: 'rgba(0,255,102,0.05)', animation: 'scan 5s linear infinite' }} />
      </div>

      {/* R3F Canvas */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <Canvas
          camera={{ position: [0, 1.5, 14], fov: 44 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* Bottom gradient for text legibility */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%',
        background: 'linear-gradient(to top, rgba(0,31,63,0.98) 0%, rgba(0,31,63,0.7) 40%, transparent 100%)',
        pointerEvents: 'none', zIndex: 5,
      }} />

      {/* Text overlay */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10,
        padding: '0 1.5rem 4rem',
        maxWidth: 1280,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          <div style={{
            display: 'inline-block',
            border: '1px solid #FF6B00',
            padding: '0.22rem 0.65rem',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.6rem', fontWeight: 700,
            letterSpacing: '0.16em', textTransform: 'uppercase',
            color: '#FF6B00', marginBottom: '0.9rem',
          }}>
            // CONSTRUCCIÓN · NÓMINA · COMPLIANCE · EDGE-FIRST
          </div>
        </motion.div>

        <motion.h1
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontWeight: 900, fontStyle: 'italic',
            fontSize: 'clamp(3.8rem, 10vw, 8.5rem)',
            letterSpacing: '-0.05em', lineHeight: 0.9,
            color: '#F7F4EF', margin: 0,
          }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          FIN<span style={{ color: '#FF6B00' }}>//</span>OBRA
        </motion.h1>

        <motion.p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 'clamp(0.78rem, 1.4vw, 0.95rem)',
            color: '#6B7C93', maxWidth: 500, lineHeight: 1.65,
            marginTop: '0.9rem', marginBottom: '1.5rem',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.8 }}
        >
          Control biométrico, nómina automatizada y cumplimiento REPSE/SIROC/IMSS
          en obras de construcción. Sin papel. Sin excusas.
        </motion.p>

        <motion.div
          style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
        >
          {KPIS.map(kpi => (
            <div key={kpi.label}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
                fontSize: 'clamp(1.4rem, 2.4vw, 2rem)',
                color: '#FF6B00', letterSpacing: '-0.02em', lineHeight: 1,
              }}>{kpi.val}</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.57rem', letterSpacing: '0.14em',
                color: '#6B7C93', textTransform: 'uppercase', marginTop: '0.25rem',
              }}>{kpi.label}</div>
            </div>
          ))}
        </motion.div>

        <motion.div
          style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.2 }}
        >
          <a href="#dolor" style={{
            display: 'inline-block',
            border: '3px solid #FF6B00',
            background: '#FF6B00',
            color: '#001F3F',
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700, fontSize: '0.75rem',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            padding: '0.7rem 1.5rem', textDecoration: 'none',
            cursor: 'pointer',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#001F3F'; (e.currentTarget as HTMLAnchorElement).style.color = '#FF6B00'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#FF6B00'; (e.currentTarget as HTMLAnchorElement).style.color = '#001F3F'; }}
          >
            Ver el Problema →
          </a>
          <a href="#cta" style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem',
            color: '#6B7C93', textDecoration: 'none', letterSpacing: '0.1em',
            textTransform: 'uppercase', borderBottom: '1px solid #2A4A70',
            paddingBottom: '0.1em',
          }}>
            Solicitar Demo
          </a>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.6 }}
        style={{
          position: 'absolute', bottom: '2rem', right: '2rem', zIndex: 10,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
        }}
      >
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.52rem', letterSpacing: '0.2em',
          color: '#2A4A70', textTransform: 'uppercase',
          writingMode: 'vertical-rl',
        }}>SCROLL</div>
        <div style={{ width: '1px', height: '2.5rem', background: 'linear-gradient(to bottom, #2A4A70, transparent)' }} />
      </motion.div>
    </section>
  );
}
