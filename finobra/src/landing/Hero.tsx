import React, { useRef, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════════════════
//  SHARED STATE — module-level (zero React re-renders)
// ═══════════════════════════════════════════════════════════
const scroll = { v: 0 };

// ═══════════════════════════════════════════════════════════
//  CAMERA PATH — fly through building on scroll
// ═══════════════════════════════════════════════════════════
const CAM_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3( 20, 10, 22),  // exterior overview
  new THREE.Vector3( 13,  6, 16),
  new THREE.Vector3(  6,  3, 11),
  new THREE.Vector3(  2,  3,  7),  // ground floor entry
  new THREE.Vector3(  0,  4,  5),  // inside, ground
  new THREE.Vector3( -1,  8,  4),  // L1 → L2
  new THREE.Vector3(  0, 12,  3),  // L2 → L3
  new THREE.Vector3(  3, 17,  7),  // aerial
]);
const LOOK_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 8, 0), new THREE.Vector3(0, 5, 0),
  new THREE.Vector3(0, 3, 0), new THREE.Vector3(0, 3, 0),
  new THREE.Vector3(0, 5, 0), new THREE.Vector3(0, 8, 0),
  new THREE.Vector3(0,11, 0), new THREE.Vector3(0,12, 0),
]);

// ═══════════════════════════════════════════════════════════
//  BUILDING CONSTANTS
// ═══════════════════════════════════════════════════════════
const FLOOR_H = 4.2;
const N_FLOORS = 4;
const BW = 11;
const BD = 7.5;
const COL_POS: [number, number][] = [
  [-4.5,-3.2],[4.5,-3.2],[-4.5,3.2],[4.5,3.2],
  [0,  -3.2],[0,   3.2],[-4.5,0  ],[4.5,0  ],
];
const WORKERS: [number,number,number,number][] = [
  [-2.5,0.5,-1.5,0.20],[-0.5,0.5, 0.8,0.24],[2.2,0.5,-1.0,0.28],[1.0,0.5,2.0,0.32],
  [-3.2,4.7, 0.2,0.48],[0.8, 4.7,-1.8,0.52],[2.6,4.7, 1.2,0.56],
  [-1.8,8.9, 1.2,0.68],[1.8, 8.9,-1.6,0.72],[0.2,8.9, 2.2,0.76],
  [-2.2,13.1,-0.8,0.84],[1.2,13.1, 0.8,0.88],
];

// ═══════════════════════════════════════════════════════════
//  MATERIALS — HIGH CONTRAST for visibility on dark bg
// ═══════════════════════════════════════════════════════════
const MAT_COLUMN = new THREE.MeshStandardMaterial({
  color: '#5A8FC0',       // visible steel blue
  emissive: '#1A3A60',    // soft emissive glow
  emissiveIntensity: 0.6,
  metalness: 0.9,
  roughness: 0.2,
});
const MAT_SLAB = new THREE.MeshStandardMaterial({
  color: '#9AAFC0',       // light concrete
  roughness: 0.85,
  metalness: 0.0,
  transparent: true,
  opacity: 0.85,
  side: THREE.DoubleSide,
});
const MAT_REBAR = new THREE.MeshStandardMaterial({
  color: '#FF6B00',       // orange rebar — high contrast
  emissive: '#FF3300',
  emissiveIntensity: 0.3,
  metalness: 0.7,
  roughness: 0.4,
});
const MAT_EDGE_ORANGE = new THREE.LineBasicMaterial({ color: '#FF6B00', transparent: true, opacity: 0.7 });
const MAT_EDGE_BLUE   = new THREE.LineBasicMaterial({ color: '#4A9AFF', transparent: true, opacity: 0.5 });

// ═══════════════════════════════════════════════════════════
//  I-BEAM COLUMN — visible steel blue + edge lines
// ═══════════════════════════════════════════════════════════
const GEO_WEB    = new THREE.BoxGeometry(0.1, 1, 0.5);
const GEO_FLANGE = new THREE.BoxGeometry(0.52, 0.1, 0.52);
const EDGE_WEB    = new THREE.EdgesGeometry(GEO_WEB);
const EDGE_FLANGE = new THREE.EdgesGeometry(GEO_FLANGE);

function Column({ x, z }: { x: number; z: number }) {
  const h = FLOOR_H * N_FLOORS + 0.4;
  const cy = h / 2;
  return (
    <group position={[x, cy, z]}>
      {/* Web */}
      <mesh scale={[1, h, 1]} material={MAT_COLUMN} geometry={GEO_WEB} />
      <lineSegments scale={[1, h, 1]} geometry={EDGE_WEB}><primitive object={MAT_EDGE_BLUE} attach="material" /></lineSegments>
      {/* Top flange */}
      <mesh position={[0, h/2, 0]} material={MAT_COLUMN} geometry={GEO_FLANGE} />
      <lineSegments position={[0, h/2, 0]} geometry={EDGE_FLANGE}><primitive object={MAT_EDGE_ORANGE} attach="material" /></lineSegments>
      {/* Bottom flange */}
      <mesh position={[0,-h/2, 0]} material={MAT_COLUMN} geometry={GEO_FLANGE} />
      <lineSegments position={[0,-h/2, 0]} geometry={EDGE_FLANGE}><primitive object={MAT_EDGE_ORANGE} attach="material" /></lineSegments>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  FLOOR SLAB — concrete gray with orange edge border
// ═══════════════════════════════════════════════════════════
function Slab({ y }: { y: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(BW, 0.22, BD), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geo} material={MAT_SLAB} />
      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial color="#FF6B00" transparent opacity={0.9} />
      </lineSegments>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  REBAR — orange grid (high contrast)
// ═══════════════════════════════════════════════════════════
function Rebar({ y }: { y: number }) {
  const bars: JSX.Element[] = [];
  for (let i = -5; i <= 5; i += 1.8) {
    bars.push(
      <mesh key={`x${i}`} position={[i, y+0.18, 0]} material={MAT_REBAR}>
        <boxGeometry args={[0.05, 0.05, BD-0.5]} />
      </mesh>,
      <mesh key={`z${i}`} position={[0, y+0.18, i*0.68]} material={MAT_REBAR}>
        <boxGeometry args={[BW-0.5, 0.05, 0.05]} />
      </mesh>,
    );
  }
  return <>{bars}</>;
}

// ═══════════════════════════════════════════════════════════
//  GROUND GRID — orange construction grid
// ═══════════════════════════════════════════════════════════
function GroundGrid() {
  const lines = useMemo(() => {
    const pts: number[] = [];
    for (let x = -12; x <= 12; x += 2) {
      pts.push(x,-0.05,-16, x,-0.05,16);
    }
    for (let z = -16; z <= 16; z += 2) {
      pts.push(-12,-0.05,z, 12,-0.05,z);
    }
    return new Float32Array(pts);
  }, []);
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[lines, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#FF6B00" transparent opacity={0.18} />
    </lineSegments>
  );
}

// ═══════════════════════════════════════════════════════════
//  WORKER — orange figure, scroll-triggered appearance
// ═══════════════════════════════════════════════════════════
function Worker({ x, y, z, threshold }: { x:number; y:number; z:number; threshold:number }) {
  const grp = useRef<THREE.Group>(null!);
  const sc  = useRef(0);
  const ph  = useRef(Math.random() * Math.PI * 2);

  useFrame(({ clock }) => {
    if (!grp.current) return;
    // SCROLL-CONTROLLED: ease-out pop-in
    const raw = Math.max(0, Math.min((scroll.v - threshold) / 0.07, 1));
    const tgt = 1 - Math.pow(1 - raw, 3);
    sc.current += (tgt - sc.current) * 0.14;
    grp.current.scale.setScalar(sc.current * 0.75);
    // PERSISTENT: idle sway
    if (sc.current > 0.05)
      grp.current.rotation.y = Math.sin(clock.elapsedTime * 0.9 + ph.current) * 0.09;
  });

  const matOrange = new THREE.MeshStandardMaterial({ color:'#FF6B00', emissive:'#FF3300', emissiveIntensity:0.4, roughness:0.6 });
  const matDark   = new THREE.MeshStandardMaterial({ color:'#1A3050', roughness:0.8 });
  const matSkin   = new THREE.MeshStandardMaterial({ color:'#D4956A', roughness:0.85 });
  const matGlow   = new THREE.MeshStandardMaterial({ color:'#00FF66', emissive:'#00FF66', emissiveIntensity:5 });

  return (
    <group ref={grp} position={[x, y, z]} scale={0}>
      <mesh position={[-0.09,0.20,0]} material={matDark}><cylinderGeometry args={[0.065,0.055,0.56,7]} /></mesh>
      <mesh position={[ 0.09,0.20,0]} material={matDark}><cylinderGeometry args={[0.065,0.055,0.56,7]} /></mesh>
      <mesh position={[0,0.74,0]} material={matOrange}><cylinderGeometry args={[0.17,0.135,0.74,8]} /></mesh>
      <mesh position={[0,1.24,0]} material={matSkin}><sphereGeometry args={[0.145,8,6]} /></mesh>
      <mesh position={[0,1.35,0]} material={matOrange}><cylinderGeometry args={[0.20,0.145,0.1,8]} /></mesh>
      <mesh position={[0,1.60,0]} material={matGlow}><sphereGeometry args={[0.04,6,4]} /></mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════
//  EDGE DEVICE CUBES — orange raspberry pi at column bases
//  PERSISTENT: visible from scroll=0
// ═══════════════════════════════════════════════════════════
function EdgeNodes() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const matBox = new THREE.MeshStandardMaterial({ color:'#FF6B00', emissive:'#FF4400', emissiveIntensity:0.5, roughness:0.5 });
  const matLED = new THREE.MeshStandardMaterial({ color:'#00FF66', emissive:'#00FF66', emissiveIntensity:5 });

  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return;
      const p = 0.9 + 0.1 * Math.sin(clock.elapsedTime * 2.5 + i * 0.8);
      g.scale.setScalar(p);
    });
  });

  return (
    <>
      {COL_POS.map(([x, z], i) => (
        <group key={i} ref={el => { refs.current[i] = el; }} position={[x, 0.15, z]}>
          <mesh material={matBox}><boxGeometry args={[0.3, 0.18, 0.22]} /></mesh>
          <mesh position={[0.11, 0.12, 0.11]} material={matLED}><sphereGeometry args={[0.03,5,4]} /></mesh>
        </group>
      ))}
    </>
  );
}

// ═══════════════════════════════════════════════════════════
//  DATA PARTICLES — PERSISTENT green upward flow
// ═══════════════════════════════════════════════════════════
const PARTICLE_N = 280;
function DataParticles() {
  const pts = useRef<THREE.Points>(null!);
  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_N * 3);
    const spd = new Float32Array(PARTICLE_N);
    const ph  = new Float32Array(PARTICLE_N);
    for (let i = 0; i < PARTICLE_N; i++) {
      pos[i*3  ] = (Math.random()-0.5)*(BW+3);
      pos[i*3+1] = Math.random()*(FLOOR_H*N_FLOORS+5)-2;
      pos[i*3+2] = (Math.random()-0.5)*(BD+3);
      spd[i] = 0.014+Math.random()*0.022;
      ph[i]  = Math.random()*Math.PI*2;
    }
    return { positions:pos, speeds:spd, phases:ph };
  }, []);

  useFrame(({ clock }) => {
    if (!pts.current) return;
    const pos = pts.current.geometry.attributes.position.array as Float32Array;
    const t = clock.elapsedTime;
    for (let i = 0; i < PARTICLE_N; i++) {
      pos[i*3+1] += spd[i];
      pos[i*3  ] += Math.sin(t*0.5+phases[i])*0.004;
      pos[i*3+2] += Math.cos(t*0.35+phases[i]*1.4)*0.004;
      if (pos[i*3+1] > FLOOR_H*N_FLOORS+6) {
        pos[i*3+1] = -2;
        pos[i*3  ] = (Math.random()-0.5)*(BW+3);
        pos[i*3+2] = (Math.random()-0.5)*(BD+3);
      }
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#00FF66" size={0.13} sizeAttenuation transparent opacity={0.85}
        blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

// ═══════════════════════════════════════════════════════════
//  NETWORK LINES — SCROLL-CONTROLLED (fade in on building entry)
// ═══════════════════════════════════════════════════════════
function NetworkLines() {
  const ref = useRef<THREE.LineSegments>(null!);
  const op  = useRef(0);
  const seg  = useMemo(() => {
    const pts: number[] = [];
    WORKERS.forEach(([wx,wy,wz]) => {
      let md=Infinity, nx=0, nz=0;
      COL_POS.forEach(([cx,cz]) => { const d=Math.hypot(wx-cx,wz-cz); if(d<md){md=d;nx=cx;nz=cz;} });
      pts.push(wx,wy+1.62,wz, nx,wy+2.8,nz);
    });
    return new Float32Array(pts);
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    const tgt = Math.max(0, Math.min((scroll.v-0.40)/0.18, 1));
    op.current += (tgt-op.current)*0.07;
    (ref.current.material as THREE.LineBasicMaterial).opacity = op.current*0.65;
  });

  return (
    <lineSegments ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[seg,3]} /></bufferGeometry>
      <lineBasicMaterial color="#00FF66" transparent opacity={0} />
    </lineSegments>
  );
}

// ═══════════════════════════════════════════════════════════
//  CAMERA CONTROLLER
// ═══════════════════════════════════════════════════════════
function ScrollCamera() {
  const { camera } = useThree();
  const lookT = useRef(new THREE.Vector3(0,8,0));
  const cp    = useRef(new THREE.Vector3());
  const lp    = useRef(new THREE.Vector3());
  useFrame(() => {
    CAM_PATH.getPoint(scroll.v, cp.current);
    LOOK_PATH.getPoint(scroll.v, lp.current);
    camera.position.lerp(cp.current, 0.055);
    lookT.current.lerp(lp.current, 0.065);
    camera.lookAt(lookT.current);
  });
  return null;
}

// ═══════════════════════════════════════════════════════════
//  SCENE
// ═══════════════════════════════════════════════════════════
function Scene() {
  return (
    <>
      {/* Strong lighting so materials are clearly visible */}
      <ambientLight intensity={1.2} color="#6080A0" />
      <directionalLight position={[10,20,10]}  intensity={2.2} color="#E8E0D8" />
      <directionalLight position={[-8, 6,-8]}  intensity={0.8} color="#FF8040" />
      <directionalLight position={[0, -5, 10]} intensity={0.4} color="#4080C0" />
      {[1.5, 5.7, 9.9, 14.1].map(y => (
        <pointLight key={y} position={[0,y,0]} intensity={0.8} color="#3A6090" distance={15} />
      ))}

      {/* Ground grid */}
      <GroundGrid />

      {/* Building skeleton */}
      {COL_POS.map(([x,z],i)=><Column key={i} x={x} z={z} />)}
      {Array.from({length:N_FLOORS+1}).map((_,i)=>(
        <React.Fragment key={i}>
          <Slab y={i*FLOOR_H} />
          {i < N_FLOORS && <Rebar y={i*FLOOR_H} />}
        </React.Fragment>
      ))}

      {/* PERSISTENT */}
      <DataParticles />
      <EdgeNodes />

      {/* SCROLL-CONTROLLED */}
      {WORKERS.map(([x,y,z,thr],i)=><Worker key={i} x={x} y={y} z={z} threshold={thr} />)}
      <NetworkLines />
      <ScrollCamera />
    </>
  );
}

// ═══════════════════════════════════════════════════════════
//  SCROLL TEXT PHASES
// ═══════════════════════════════════════════════════════════
const PHASES = [
  {to:0.22, title:'CONTROL TOTAL',      sub:'Cada trabajador · Cada hora · Cada peso — observado'},
  {to:0.52, title:'PLANTA BAJA',         sub:'Cimientos · Colado · Registro biométrico en tiempo real'},
  {to:0.78, title:'ESTRUCTURA ACTIVA',   sub:'Encofrado · Armado · Nómina automática por piso'},
  {to:1.01, title:'COBERTURA TOTAL',     sub:'847 trabajadores · 0 multas · 100% compliance IMSS'},
];
const FLOOR_LABELS = ['PB','P1','P2','P3'];
const getPhase = (p:number) => PHASES.find(ph=>p<=ph.to) ?? PHASES[PHASES.length-1];

// ═══════════════════════════════════════════════════════════
//  HERO — MAIN EXPORT
// ═══════════════════════════════════════════════════════════
export default function Hero() {
  const wrapRef  = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const subRef   = useRef<HTMLSpanElement>(null);
  const barRef   = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top top',
        end: '+=300%',
        pin: true,
        pinSpacing: true,
        scrub: 2,
        onUpdate(self) {
          scroll.v = self.progress;
          const ph = getPhase(self.progress);
          if (titleRef.current) titleRef.current.textContent = ph.title;
          if (subRef.current)   subRef.current.textContent   = ph.sub;
          if (barRef.current)   barRef.current.style.height  = `${self.progress*100}%`;
          const fl = Math.min(3, Math.floor(self.progress*4));
          if (floorRef.current) floorRef.current.textContent = FLOOR_LABELS[fl];
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="hero" ref={wrapRef} style={{
      position:'relative', width:'100%', height:'100vh',
      overflow:'hidden', background:'#001428',
    }}>
      {/* 3D Canvas — no shadows (mobile performance) */}
      <Canvas
        camera={{ position:[20,10,22], fov:55 }}
        gl={{ antialias:true, alpha:false }}
        style={{ position:'absolute', inset:0 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* Bottom gradient */}
      <div style={{
        position:'absolute', bottom:0, left:0, right:0, height:'60%',
        background:'linear-gradient(to top,rgba(0,20,40,0.97) 0%,rgba(0,20,40,0.6) 45%,transparent 100%)',
        pointerEvents:'none', zIndex:2,
      }} />

      {/* Text overlay */}
      <div style={{
        position:'absolute', bottom:0, left:0, right:0, zIndex:10,
        padding:'0 max(1.5rem, calc(50% - 38rem)) 3.5rem',
      }}>
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
          transition={{duration:0.65,ease:[0.16,1,0.3,1],delay:0.35}} style={{marginBottom:'0.65rem'}}>
          <span style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:'0.58rem', fontWeight:700,
            letterSpacing:'0.16em', textTransform:'uppercase',
            color:'#FF6B00', border:'1px solid rgba(255,107,0,0.5)', padding:'0.2rem 0.55rem',
          }}>// CONSTRUCCIÓN · NÓMINA · COMPLIANCE · EDGE-FIRST</span>
        </motion.div>

        <motion.div initial={{opacity:0,y:22}} animate={{opacity:1,y:0}}
          transition={{duration:0.85,ease:[0.16,1,0.3,1],delay:0.5}}
          style={{
            fontFamily:"'Inter Tight',sans-serif", fontWeight:900, fontStyle:'italic',
            fontSize:'clamp(3.4rem,9vw,7.5rem)', letterSpacing:'-0.05em',
            lineHeight:0.9, color:'#F7F4EF', marginBottom:'0.55rem',
          }}>
          FIN<span style={{color:'#FF6B00'}}>//</span>OBRA
        </motion.div>

        <div style={{marginBottom:'1.4rem'}}>
          <span ref={titleRef} style={{
            display:'block', fontFamily:"'JetBrains Mono',monospace",
            fontWeight:700, fontSize:'clamp(0.8rem,1.7vw,1.1rem)',
            color:'#00FF66', letterSpacing:'0.14em',
            textTransform:'uppercase', marginBottom:'0.25rem',
          }}>CONTROL TOTAL</span>
          <span ref={subRef} style={{
            display:'block', fontFamily:"'JetBrains Mono',monospace",
            fontSize:'clamp(0.7rem,1.2vw,0.85rem)', color:'#6B7C93', lineHeight:1.55,
          }}>Cada trabajador · Cada hora · Cada peso — observado</span>
        </div>

        <motion.div style={{display:'flex',gap:'2.2rem',flexWrap:'wrap',marginBottom:'1.4rem'}}
          initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.55,delay:1.0}}>
          {[['$1.2M','ARR Año 3'],['847+','Trabajadores'],['100%','IMSS'],['<2 s','Edge sync']].map(([v,l])=>(
            <div key={l}>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,
                fontSize:'clamp(1.3rem,2.2vw,1.85rem)',color:'#FF6B00',lineHeight:1}}>{v}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.55rem',
                letterSpacing:'0.14em',color:'#6B7C93',textTransform:'uppercase',marginTop:'0.2rem'}}>{l}</div>
            </div>
          ))}
        </motion.div>

        <motion.div style={{display:'flex',gap:'1rem',alignItems:'center',flexWrap:'wrap'}}
          initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.45,delay:1.25}}>
          <a href="#dolor" style={{
            border:'3px solid #FF6B00',background:'#FF6B00',color:'#001428',
            fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:'0.72rem',
            letterSpacing:'0.08em',textTransform:'uppercase',
            padding:'0.65rem 1.35rem',textDecoration:'none',display:'inline-block',
          }}
          onMouseEnter={e=>{const t=e.currentTarget;t.style.background='#001428';t.style.color='#FF6B00';}}
          onMouseLeave={e=>{const t=e.currentTarget;t.style.background='#FF6B00';t.style.color='#001428';}}
          onMouseDown={e=>{(e.currentTarget as HTMLElement).style.transform='scale(0.97)';}}
          onMouseUp={e=>{(e.currentTarget as HTMLElement).style.transform='';}}
          >Explorar →</a>
          <a href="#cta" style={{
            fontFamily:"'JetBrains Mono',monospace",fontSize:'0.68rem',
            color:'#6B7C93',textDecoration:'none',letterSpacing:'0.1em',
            textTransform:'uppercase',borderBottom:'1px solid #2A4A70',paddingBottom:'0.08em',
          }}>Demo Gratis</a>
        </motion.div>
      </div>

      {/* Scroll rail */}
      <div style={{
        position:'absolute',right:'1.25rem',top:'5rem',bottom:'1.5rem',
        zIndex:10,display:'flex',flexDirection:'column',
        alignItems:'center',gap:'0.5rem',width:'1.5rem',
      }}>
        <div ref={floorRef} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.62rem',fontWeight:700,color:'#FF6B00'}}>PB</div>
        <div style={{flex:1,width:'1px',background:'#1A3050',position:'relative',overflow:'hidden'}}>
          <div ref={barRef} style={{position:'absolute',top:0,left:0,right:0,height:'0%',background:'#00FF66'}} />
        </div>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.48rem',color:'#2A4A70',
          textTransform:'uppercase',letterSpacing:'0.14em',writingMode:'vertical-rl'}}>scroll</div>
      </div>
    </section>
  );
}
