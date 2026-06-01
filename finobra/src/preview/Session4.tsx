import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, Detailed } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { gsap } from 'gsap';

// ── Design tokens ───────────────────────────────────────
const C = {
  void:'#020C1B', orange:'#FF6B00', green:'#00FF66',
  cyan:'#00D4FF', blue:'#2A4A70', cream:'#F7F4EF',
  muted:'#6B7C93', red:'#FF3B30', gold:'#C9933A',
} as const;

// ── Shared helpers ──────────────────────────────────────
function useCardProgress(dur: number) {
  const ref = useRef(0);
  useEffect(() => {
    const tl = gsap.timeline({ repeat:-1, yoyo:true });
    tl.to(ref, { current:1, duration:dur, ease:'power1.inOut' });
    return () => { tl.kill(); };
  }, [dur]);
  return ref;
}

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
    <div style={{ position:'absolute', bottom:0, left:0, right:0, height:2, background:'rgba(42,74,112,0.3)' }}>
      <div ref={barRef} style={{ height:'100%', background:C.orange, width:'0%' }} />
    </div>
  );
}

// Card wrapper with label overlay
function AnimCard({ label, sub, children }: { label:string; sub:string; children:React.ReactNode }) {
  return (
    <div style={{ position:'relative', overflow:'hidden', background:'#000B18', display:'flex', flexDirection:'column' }}>
      {/* Label overlay */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, zIndex:10,
        padding:'0.3rem 0.65rem',
        background:'rgba(0,10,24,0.72)',
        borderBottom:`1px solid rgba(42,74,112,0.5)`,
        display:'flex', alignItems:'baseline', gap:'0.5rem',
        backdropFilter:'blur(4px)',
        pointerEvents:'none',
      }}>
        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:'0.62rem', letterSpacing:'0.12em', color:C.orange }}>{label}</span>
        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.5rem', letterSpacing:'0.08em', color:C.muted }}>{sub}</span>
      </div>
      {/* Content fills remaining space */}
      <div style={{ flex:1, minHeight:0, position:'relative' }}>
        {children}
      </div>
    </div>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1-t, 2.5);
const clamp   = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ══════════════════════════════════════════════════════════════════
//  01 · OBRA — Fat Lines + Bloom + LOD (drei Detailed)
// ══════════════════════════════════════════════════════════════════

const NF=10, FH=4, BW=14, BD=9;

const OBRA_CAM4 = new THREE.CatmullRomCurve3([
  new THREE.Vector3(38, 32, 38),
  new THREE.Vector3(20, 22, 20),
  new THREE.Vector3(7, 16, 7),
  new THREE.Vector3(2, 10, -14),
  new THREE.Vector3(-4, 6, -16),
  new THREE.Vector3(-22, 10, -4),
  new THREE.Vector3(-30, 22, 10),
]);

// Pre-computed fat-line points per floor slab
const SLAB_OUTLINE: [number,number,number][] = [
  [-BW/2, 0, -BD/2], [BW/2, 0, -BD/2], [BW/2, 0, BD/2], [-BW/2, 0, BD/2], [-BW/2, 0, -BD/2],
];
// Blueprint grid on ground
const GRID_LINES: [number,number,number][] = (() => {
  const pts: [number,number,number][] = [];
  for (let x=-BW/2; x<=BW/2; x+=2.5) { pts.push([x,0,-BD/2]); pts.push([x,0,BD/2]); }
  for (let z=-BD/2; z<=BD/2; z+=2.5) { pts.push([-BW/2,0,z]);  pts.push([BW/2,0,z]); }
  return pts;
})();

const WORKERS4 = [
  {fl:0,x:3,z:2},{fl:0,x:-3,z:-2},{fl:0,x:1,z:3},
  {fl:3,x:4,z:0},{fl:3,x:-4,z:1},
  {fl:6,x:2,z:-2},{fl:6,x:-2,z:2},
  {fl:9,x:0,z:1},
];

function ObraWorker4({ x,y,z,mat }: { x:number; y:number; z:number; mat:THREE.MeshStandardMaterial }) {
  return (
    <group position={[x,y,z]}>
      <mesh material={mat} position={[0,0.14,0]} scale={[1,1.1,1]}><sphereGeometry args={[0.13,10,10]} /></mesh>
      <mesh material={mat} position={[0,-0.22,0]}><capsuleGeometry args={[0.08,0.38,4,8]} /></mesh>
      <mesh material={mat} position={[-0.19,-0.12,0]} rotation={[0,0, 0.52]}><capsuleGeometry args={[0.04,0.26,3,6]} /></mesh>
      <mesh material={mat} position={[ 0.19,-0.12,0]} rotation={[0,0,-0.52]}><capsuleGeometry args={[0.04,0.26,3,6]} /></mesh>
      <mesh material={mat} position={[-0.09,-0.64,0]} rotation={[0,0, 0.06]}><capsuleGeometry args={[0.05,0.34,3,6]} /></mesh>
      <mesh material={mat} position={[ 0.09,-0.64,0]} rotation={[0,0,-0.06]}><capsuleGeometry args={[0.05,0.34,3,6]} /></mesh>
    </group>
  );
}

// High-detail floor (shown when camera < 25 units)
function FloorHigh({ f, mSlab, mBeam, mSteel, edgeSlab }: {
  f:number; mSlab:THREE.Material; mBeam:THREE.Material; mSteel:THREE.Material;
  edgeSlab:THREE.EdgesGeometry;
}) {
  const COL_POS: [number,number][] = [
    [-BW/2+0.3,-BD/2+0.3],[BW/2-0.3,-BD/2+0.3],[-BW/2+0.3,BD/2-0.3],[BW/2-0.3,BD/2-0.3],
    [0,-BD/2+0.3],[0,BD/2-0.3],[-BW/4,-BD/2+0.3],[BW/4,-BD/2+0.3],
    [-BW/4,BD/2-0.3],[BW/4,BD/2-0.3],
  ];
  return (
    <group position={[0,f*FH,0]}>
      <mesh material={mSlab}><boxGeometry args={[BW,0.25,BD]} /></mesh>
      {/* Fat orange slab outline (Line from drei — uses Line2 internally) */}
      <Line points={SLAB_OUTLINE} color="#FF6B00" lineWidth={2.2} />
      {COL_POS.map(([cx,cz],ci) => (
        <group key={ci} position={[cx,FH/2,cz]}>
          <mesh material={mSteel}><boxGeometry args={[0.55,FH,0.55]} /></mesh>
        </group>
      ))}
      <mesh material={mBeam} position={[0,FH*0.5,-BD/2+0.15]}><boxGeometry args={[BW,0.2,0.2]} /></mesh>
      <mesh material={mBeam} position={[0,FH*0.5, BD/2-0.15]}><boxGeometry args={[BW,0.2,0.2]} /></mesh>
    </group>
  );
}

// Medium-detail floor (25-50 units) — no fat lines, simpler columns
function FloorMed({ f, mSlab, mBeam }: { f:number; mSlab:THREE.Material; mBeam:THREE.Material }) {
  return (
    <group position={[0,f*FH,0]}>
      <mesh material={mSlab}><boxGeometry args={[BW,0.25,BD]} /></mesh>
      <mesh material={mBeam} position={[0,FH*0.5,-BD/2+0.15]}><boxGeometry args={[BW,0.2,0.2]} /></mesh>
    </group>
  );
}

// Low-detail building (> 50 units) — single box silhouette
function BuildingLow({ mat }: { mat:THREE.Material }) {
  return (
    <mesh material={mat} position={[0,NF*FH*0.5,0]}>
      <boxGeometry args={[BW,NF*FH,BD]} />
    </mesh>
  );
}

function ObraInner4({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const camVec = useRef(new THREE.Vector3(38, 32, 38));
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0,0,-1), 2), []);

  const mGlass = useMemo(() => new THREE.MeshPhysicalMaterial({
    color:'#3A7A99', transparent:true, opacity:0.16, roughness:0.04, metalness:0.92,
    side:THREE.DoubleSide, clippingPlanes:[clipPlane],
  }), [clipPlane]);
  const mSteel = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#5A8FC0', metalness:0.95, roughness:0.12, emissive:'#1E4A80', emissiveIntensity:0.6,
  }), []);
  const mBeam = useMemo(() => new THREE.MeshStandardMaterial({
    // High emissive so Bloom picks it up
    color:'#FF6B00', emissive:'#FF4400', emissiveIntensity:1.2, metalness:0.7, roughness:0.3,
  }), []);
  const mSlab = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#253242', roughness:0.85, emissive:'#0A1520', emissiveIntensity:0.15,
    clippingPlanes:[clipPlane], transparent:true, opacity:0.92,
  }), [clipPlane]);
  const mCore = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#182535', roughness:0.9, clippingPlanes:[clipPlane],
  }), [clipPlane]);
  const mLow = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#253242', transparent:true, opacity:0.85, roughness:0.9,
  }), []);
  const mW1 = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#FF6B00', emissive:'#FF4400', emissiveIntensity:0.8, roughness:0.6, transparent:true, opacity:0,
  }), []);
  const mW2 = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#F7F4EF', emissive:'#4080A0', emissiveIntensity:0.4, roughness:0.7, transparent:true, opacity:0,
  }), []);
  const edgeSlab = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW,0.25,BD)), []);

  const glassPanels = useMemo<React.ReactElement[]>(() => {
    const els: React.ReactElement[] = [];
    for (let f=0; f<NF; f++) {
      const fy=f*FH+FH/2;
      els.push(
        <mesh key={`gf${f}`} material={mGlass} position={[0,fy,-BD/2]}><planeGeometry args={[BW,FH]} /></mesh>,
        <mesh key={`gb${f}`} material={mGlass} position={[0,fy, BD/2]} rotation={[0,Math.PI,0]}><planeGeometry args={[BW,FH]} /></mesh>,
        <mesh key={`gl${f}`} material={mGlass} position={[-BW/2,fy,0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[BD,FH]} /></mesh>,
        <mesh key={`gr${f}`} material={mGlass} position={[ BW/2,fy,0]} rotation={[0, Math.PI/2,0]}><planeGeometry args={[BD,FH]} /></mesh>,
      );
    }
    return els;
  }, [mGlass]);

  useFrame(({ gl, clock }) => {
    gl.localClippingEnabled = true;
    const p = progress.current;
    const t = clock.getElapsedTime();
    OBRA_CAM4.getPoint(clamp(p,0,1), camVec.current);
    camera.position.lerp(camVec.current, 0.038);
    camera.lookAt(0, NF*FH*0.42, 0);
    const cp = easeOut(clamp((p-0.18)/0.55,0,1));
    clipPlane.constant = 1.5 - cp*(BD+5);
    mW1.opacity = easeOut(clamp((p-0.35)/0.3,0,1));
    mW2.opacity = mW1.opacity * 0.88;
    const pulse = 0.6 + 0.4*Math.sin(t*1.8);
    mBeam.emissiveIntensity  = 1.0 + 0.5*pulse; // high for Bloom
    mSteel.emissiveIntensity = 0.4 + 0.3*pulse;
  });

  return (
    <>
      <color attach="background" args={['#000B18']} />
      <fog attach="fog" args={['#000B18',40,110]} />
      <ambientLight intensity={0.8} color="#405070" />
      <directionalLight position={[15,26,10]} intensity={2.2} color="#E0D0B0" />
      <directionalLight position={[-10,8,-8]} intensity={0.9} color="#FF8040" />
      <pointLight position={[0,NF*FH*0.5,0]} intensity={1.5} color="#4060C0" distance={30} decay={2} />

      {/* Blueprint grid (fat lines) */}
      <group position={[0,-0.08,0]}>
        <Line points={GRID_LINES} color="#002244" lineWidth={0.6} segments />
      </group>

      {/* LOD building — drei Detailed: distances = switch at 25 and 50 units */}
      <Detailed distances={[0, 25, 50]}>
        {/* High detail */}
        <group>
          {Array.from({length:NF}, (_,f) => (
            <FloorHigh key={f} f={f} mSlab={mSlab} mBeam={mBeam} mSteel={mSteel} edgeSlab={edgeSlab} />
          ))}
        </group>
        {/* Medium detail */}
        <group>
          {Array.from({length:NF}, (_,f) => (
            <FloorMed key={f} f={f} mSlab={mSlab} mBeam={mBeam} />
          ))}
        </group>
        {/* Low detail */}
        <BuildingLow mat={mLow} />
      </Detailed>

      <mesh material={mCore} position={[0,NF*FH/2-0.5,0]}>
        <boxGeometry args={[2.8,NF*FH+1,2.8]} />
      </mesh>
      {glassPanels}
      {WORKERS4.map((w,i) => (
        <ObraWorker4 key={i} x={w.x} y={w.fl*FH+0.8} z={w.z} mat={i%2===0?mW1:mW2} />
      ))}
    </>
  );
}

function ObraCard4({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <AnimCard label="01 · OBRA" sub="Fat Lines · LOD · Bloom · Clipping">
      <Canvas camera={{ position:[38,32,38], fov:48 }} style={{ width:'100%', height:'100%' }} gl={{ antialias:true }}>
        <ObraInner4 progress={progress} />
        <EffectComposer>
          <Bloom luminanceThreshold={0.2} intensity={0.9} mipmapBlur levels={4} />
        </EffectComposer>
      </Canvas>
      <ProgressBar progress={progress} />
    </AnimCard>
  );
}

// ══════════════════════════════════════════════════════════════════
//  02 · SEÑALES — Denser glow + wider bezier trails + Bloom simulation
// ══════════════════════════════════════════════════════════════════

const SEN4_NODES = [
  { rx:0.16, ry:0.48, label:'EDGE NODE A', col:'#00FF66' },
  { rx:0.50, ry:0.18, label:'GATEWAY',     col:'#00D4FF' },
  { rx:0.84, ry:0.48, label:'CLOUD SYNC',  col:'#FF6B00' },
  { rx:0.32, ry:0.80, label:'EDGE NODE B', col:'#00FF66' },
  { rx:0.68, ry:0.80, label:'EDGE NODE C', col:'#00FF66' },
  { rx:0.50, ry:0.50, label:'CORE',        col:'#C9933A' },
  { rx:0.18, ry:0.25, label:'EDGE NODE D', col:'#00FF66' },
  { rx:0.82, ry:0.25, label:'EDGE NODE E', col:'#00D4FF' },
];

type FP4 = { t:number; spd:number; from:number; to:number; cp:[number,number,number,number] };
type SP4 = { x:number; y:number; vx:number; vy:number; age:number; maxAge:number };

function bzPt4(t:number,x0:number,y0:number,cx1:number,cy1:number,cx2:number,cy2:number,x1:number,y1:number):[number,number]{
  const m=1-t;
  return [m*m*m*x0+3*m*m*t*cx1+3*m*t*t*cx2+t*t*t*x1, m*m*m*y0+3*m*m*t*cy1+3*m*t*t*cy2+t*t*t*y1];
}
function mkFP4():FP4{
  const from=Math.floor(Math.random()*SEN4_NODES.length);
  let to=Math.floor(Math.random()*SEN4_NODES.length);
  if(to===from) to=(to+1)%SEN4_NODES.length;
  return {t:Math.random(),spd:0.006+Math.random()*0.011,from,to,cp:[0.15+Math.random()*0.7,0.1+Math.random()*0.8,0.15+Math.random()*0.7,0.1+Math.random()*0.8]};
}
function mkSP4():SP4{
  return {x:Math.random(),y:0.9+Math.random()*0.1,vx:(Math.random()-0.5)*0.0006,vy:-0.00018-Math.random()*0.00035,age:Math.random()*100,maxAge:140+Math.random()*120};
}

function SenalesCard4({ progress }: { progress: React.MutableRefObject<number> }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv=cvRef.current; if(!cv) return;
    const fast:FP4[]=Array.from({length:64},mkFP4);
    const slow:SP4[]=Array.from({length:40},mkSP4);
    let raf:number;
    const resize=()=>{ cv.width=cv.offsetWidth*devicePixelRatio; cv.height=cv.offsetHeight*devicePixelRatio; };
    resize(); const ro=new ResizeObserver(resize); ro.observe(cv);
    const tick=()=>{
      const ctx=cv.getContext('2d'); if(!ctx){raf=requestAnimationFrame(tick);return;}
      const W=cv.width,H=cv.height,p=progress.current,ints=0.42+p*0.58;
      // POV persistence
      ctx.fillStyle=`rgba(0,10,24,${0.12+(1-p)*0.06})`; ctx.fillRect(0,0,W,H);
      const px=(r:number)=>r*W, py=(r:number)=>r*H;
      // Static connection lines
      SEN4_NODES.forEach((n1,a)=>SEN4_NODES.forEach((n2,b)=>{
        if(b<=a)return;
        ctx.beginPath(); ctx.moveTo(px(n1.rx),py(n1.ry)); ctx.lineTo(px(n2.rx),py(n2.ry));
        ctx.strokeStyle=`rgba(0,212,255,${0.03+p*0.04})`; ctx.lineWidth=0.5; ctx.stroke();
      }));
      // Bloom-simulated node halos (stacked radial gradients)
      SEN4_NODES.forEach(n=>{
        const nx=px(n.rx),ny=py(n.ry);
        // Outer bloom corona (large radius, very dim)
        const g1=ctx.createRadialGradient(nx,ny,0,nx,ny,36*ints);
        g1.addColorStop(0,n.col+'30'); g1.addColorStop(1,n.col+'00');
        ctx.beginPath(); ctx.arc(nx,ny,36*ints,0,Math.PI*2); ctx.fillStyle=g1; ctx.fill();
        // Inner halo
        const g2=ctx.createRadialGradient(nx,ny,0,nx,ny,18*ints);
        g2.addColorStop(0,n.col+'70'); g2.addColorStop(1,n.col+'00');
        ctx.beginPath(); ctx.arc(nx,ny,18*ints,0,Math.PI*2); ctx.fillStyle=g2; ctx.fill();
        // Core
        ctx.save(); ctx.shadowBlur=16*ints; ctx.shadowColor=n.col;
        ctx.beginPath(); ctx.arc(nx,ny,5+ints*2,0,Math.PI*2); ctx.fillStyle=n.col; ctx.fill();
        ctx.restore();
        ctx.font=`700 ${Math.round(8+ints*2)}px JetBrains Mono,monospace`;
        ctx.fillStyle=n.col; ctx.globalAlpha=0.65+ints*0.35;
        ctx.fillText(n.label,nx+12,ny-9); ctx.globalAlpha=1;
      });
      // Fast data particles along bezier paths
      fast.forEach(fp=>{
        fp.t+=fp.spd*ints;
        if(fp.t>1){Object.assign(fp,mkFP4());fp.t=0;}
        const n1=SEN4_NODES[fp.from],n2=SEN4_NODES[fp.to];
        const [bx,by]=bzPt4(fp.t,px(n1.rx),py(n1.ry),fp.cp[0]*W,fp.cp[1]*H,fp.cp[2]*W,fp.cp[3]*H,px(n2.rx),py(n2.ry));
        ctx.save(); ctx.shadowBlur=12*ints; ctx.shadowColor='#00D4FF';
        ctx.beginPath(); ctx.arc(bx,by,2.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,212,255,${0.9*ints})`; ctx.fill(); ctx.restore();
      });
      // Slow presence particles
      slow.forEach(sp=>{
        sp.x+=sp.vx; sp.y+=sp.vy; sp.age++;
        if(sp.age>sp.maxAge||sp.y<-0.05||sp.x<-0.05||sp.x>1.05){Object.assign(sp,mkSP4());sp.age=0;}
        const alpha=Math.sin(sp.age/sp.maxAge*Math.PI)*0.65*ints;
        ctx.save(); ctx.shadowBlur=18*ints; ctx.shadowColor='#00FF66';
        ctx.beginPath(); ctx.arc(sp.x*W,sp.y*H,3.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,255,102,${alpha})`; ctx.fill(); ctx.restore();
      });
      raf=requestAnimationFrame(tick);
    };
    tick();
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
  },[progress]);
  return (
    <AnimCard label="02 · SEÑALES" sub="Dual-layer · Bezier trails · POV persistence">
      <canvas ref={cvRef} style={{width:'100%',height:'100%',display:'block',background:'#000C1A'}} />
      <ProgressBar progress={progress} />
    </AnimCard>
  );
}

// ══════════════════════════════════════════════════════════════════
//  03 · COBERTURA — Fat-line simulation + GSAP-driven transition
// ══════════════════════════════════════════════════════════════════

function CoberturaCard4({ progress }: { progress: React.MutableRefObject<number> }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv=cvRef.current; if(!cv) return;
    const GW=9,GH=7,MX=0.08,MY=0.14,GRW=1-2*MX,GRH=1-2*MY;
    const before=new Set<number>();
    while(before.size<Math.floor(GW*GH*0.38)) before.add(Math.floor(Math.random()*GW*GH));
    const all=Array.from({length:GW*GH},(_,i)=>i);
    const beforeList=all.filter(i=>before.has(i));
    const afterList=all.filter(i=>!before.has(i));
    const packets:{from:number;to:number;t:number;spd:number}[]=[];
    let raf:number;
    const resize=()=>{cv.width=cv.offsetWidth*devicePixelRatio;cv.height=cv.offsetHeight*devicePixelRatio;};
    resize(); const ro=new ResizeObserver(resize); ro.observe(cv);
    const tick=()=>{
      const ctx=cv.getContext('2d'); if(!ctx){raf=requestAnimationFrame(tick);return;}
      const W=cv.width,H=cv.height,p=progress.current;
      ctx.fillStyle='#000C1A'; ctx.fillRect(0,0,W,H);
      const nx=(i:number)=>(MX+(i%GW)/(GW-1)*GRW)*W;
      const ny=(i:number)=>(MY+Math.floor(i/GW)/(GH-1)*GRH)*H;
      const covFrac=clamp(0.38+p*0.62/0.8,0.38,1.0);
      const nExtra=Math.max(0,Math.round(covFrac*GW*GH)-beforeList.length);
      const active=new Set([...beforeList,...afterList.slice(0,nExtra)]);
      // Fat-simulated edges (lineWidth 2.5 = "fat line" feel in Canvas 2D)
      active.forEach(i=>{
        [i+1,i+GW].forEach(j=>{
          if(j>=GW*GH||!active.has(j))return;
          if(j===i+1&&Math.floor(i/GW)!==Math.floor(j/GW))return;
          ctx.save(); ctx.shadowBlur=6; ctx.shadowColor='#00FF66';
          ctx.beginPath(); ctx.moveTo(nx(i),ny(i)); ctx.lineTo(nx(j),ny(j));
          ctx.strokeStyle=`rgba(0,255,102,${0.30+p*0.35})`; ctx.lineWidth=2.5; ctx.stroke();
          ctx.restore();
        });
      });
      // Uncovered nodes
      for(let i=0;i<GW*GH;i++){
        if(active.has(i))continue;
        ctx.beginPath(); ctx.arc(nx(i),ny(i),5,0,Math.PI*2);
        ctx.fillStyle=`rgba(255,59,48,${0.18+(1-p)*0.45})`; ctx.fill();
        ctx.beginPath(); ctx.arc(nx(i),ny(i),10,0,Math.PI*2);
        ctx.strokeStyle='rgba(255,59,48,0.08)'; ctx.lineWidth=1.5; ctx.stroke();
      }
      // Covered nodes
      active.forEach(i=>{
        ctx.save(); ctx.shadowBlur=12; ctx.shadowColor='#00FF66';
        ctx.beginPath(); ctx.arc(nx(i),ny(i),5,0,Math.PI*2); ctx.fillStyle='#00FF66'; ctx.fill();
        ctx.restore();
      });
      // Traveling packets (GSAP ease-in-out principle 5)
      if(p>0.6){
        if(packets.length<24&&Math.random()<0.09){
          const arr=Array.from(active);
          const from=arr[Math.floor(Math.random()*arr.length)];
          const nbrs=[from+1,from-1,from+GW,from-GW].filter(j=>
            j>=0&&j<GW*GH&&active.has(j)&&
            !(j===from+1&&Math.floor(from/GW)!==Math.floor(j/GW))&&
            !(j===from-1&&Math.floor(from/GW)!==Math.floor(j/GW))
          );
          if(nbrs.length) packets.push({from,to:nbrs[Math.floor(Math.random()*nbrs.length)],t:0,spd:0.018+Math.random()*0.025});
        }
        for(let k=packets.length-1;k>=0;k--){
          const pk=packets[k]; pk.t+=pk.spd; if(pk.t>=1){packets.splice(k,1);continue;}
          const bx=nx(pk.from)+(nx(pk.to)-nx(pk.from))*pk.t;
          const by=ny(pk.from)+(ny(pk.to)-ny(pk.from))*pk.t;
          ctx.save(); ctx.shadowBlur=10; ctx.shadowColor='#00D4FF';
          ctx.beginPath(); ctx.arc(bx,by,4,0,Math.PI*2); ctx.fillStyle='#00D4FF'; ctx.fill();
          ctx.restore();
        }
      }
      // Counter + labels
      const pct=Math.round(covFrac*100);
      ctx.textAlign='right'; ctx.font=`900 ${Math.round(H*0.065)}px Inter Tight,sans-serif`;
      ctx.fillStyle=pct===100?'#00FF66':pct<65?'#FF3B30':'#FF6B00';
      ctx.fillText(`${pct}%`,W-16,H-16);
      ctx.font=`700 ${Math.round(H*0.021)}px JetBrains Mono,monospace`;
      ctx.fillStyle=pct===100?'rgba(0,255,102,0.85)':'rgba(255,59,48,0.7)';
      ctx.fillText(pct===100?'CERO PUNTOS CIEGOS':`${100-pct}% SIN COBERTURA`,W-16,H-16-H*0.073);
      ctx.textAlign='left'; ctx.fillStyle='rgba(107,124,147,0.7)';
      ctx.fillText(`${GW}×${GH} NODOS · COBERTURA RF`,14,20);
      if(p>0.9){
        ctx.fillStyle=`rgba(0,255,102,${(p-0.9)/0.1})`;
        ctx.fillText('EVERY WORKER · EVERY HOUR · EVERY PESO',14,H-16);
      }
      raf=requestAnimationFrame(tick);
    };
    tick();
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
  },[progress]);
  return (
    <AnimCard label="03 · COBERTURA" sub="38%→100% · Fat lines · Packets">
      <canvas ref={cvRef} style={{width:'100%',height:'100%',display:'block',background:'#000C1A'}} />
      <ProgressBar progress={progress} />
    </AnimCard>
  );
}

// ══════════════════════════════════════════════════════════════════
//  04 · RUVIEW — Organic humanoid + Bloom + responsive metrics
// ══════════════════════════════════════════════════════════════════

const NR = 9; // ring count

function RuviewFigure4({ mat }: { mat: THREE.MeshStandardMaterial }) {
  const torsoRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const b = 0.97 + 0.03*Math.sin(clock.getElapsedTime()*1.1);
    if (torsoRef.current) torsoRef.current.scale.set(b,1,b);
  });
  return (
    <group>
      <mesh material={mat} position={[0,1.92,0]} scale={[1,1.08,1]}><sphereGeometry args={[0.16,12,12]} /></mesh>
      <mesh material={mat} position={[0,1.65,0]}><capsuleGeometry args={[0.06,0.18,4,8]} /></mesh>
      <mesh ref={torsoRef} material={mat} position={[0,1.1,0]}><capsuleGeometry args={[0.19,0.7,6,12]} /></mesh>
      <mesh material={mat} position={[0,0.58,0]}><sphereGeometry args={[0.16,8,8]} /></mesh>
      <mesh material={mat} position={[-0.36,1.18,0]} rotation={[0,0, 0.42]}><capsuleGeometry args={[0.06,0.36,4,8]} /></mesh>
      <mesh material={mat} position={[ 0.36,1.18,0]} rotation={[0,0,-0.42]}><capsuleGeometry args={[0.06,0.36,4,8]} /></mesh>
      <mesh material={mat} position={[-0.54,0.85,0]} rotation={[0,0, 0.18]}><capsuleGeometry args={[0.045,0.32,4,8]} /></mesh>
      <mesh material={mat} position={[ 0.54,0.85,0]} rotation={[0,0,-0.18]}><capsuleGeometry args={[0.045,0.32,4,8]} /></mesh>
      <mesh material={mat} position={[-0.14,0.18,0]} rotation={[0,0, 0.10]}><capsuleGeometry args={[0.08,0.46,4,8]} /></mesh>
      <mesh material={mat} position={[ 0.14,0.18,0]} rotation={[0,0,-0.10]}><capsuleGeometry args={[0.08,0.46,4,8]} /></mesh>
      <mesh material={mat} position={[-0.13,-0.46,0]} rotation={[0,0, 0.05]}><capsuleGeometry args={[0.065,0.44,4,8]} /></mesh>
      <mesh material={mat} position={[ 0.13,-0.46,0]} rotation={[0,0,-0.05]}><capsuleGeometry args={[0.065,0.44,4,8]} /></mesh>
    </group>
  );
}

function RuviewInner4({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const camTarget = useRef(new THREE.Vector3(0,1.6,4.5));
  const ringsRef = useRef<THREE.Group>(null!);
  const scanRef  = useRef<THREE.Mesh>(null!);

  const mFig = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#4A90D9',
    // High emissive for Bloom
    emissive:'#2060C0', emissiveIntensity:1.8,
    metalness:0.2, roughness:0.55, transparent:true, opacity:0,
  }), []);
  const ringMats = useMemo(() => Array.from({length:NR}, (_,i) => new THREE.MeshBasicMaterial({
    color:i%2===0?'#00FF66':'#00D4FF', transparent:true, opacity:0, side:THREE.DoubleSide,
  })), []);
  const mScan = useMemo(() => new THREE.MeshBasicMaterial({
    color:'#00FF66', transparent:true, opacity:0, side:THREE.DoubleSide,
  }), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(1.0,1.07,64), []);

  useFrame(({ clock }) => {
    const t=clock.getElapsedTime(), p=progress.current;
    // Gentle orbit
    const angle=t*0.18, r=4.5;
    camTarget.current.set(Math.sin(angle)*r, 1.6, Math.cos(angle)*r);
    camera.position.lerp(camTarget.current, 0.022);
    camera.lookAt(0, 1.0, 0);
    const figP=easeOut(clamp((p-0.1)/0.35,0,1));
    mFig.opacity = figP*0.88;
    mScan.opacity = 0.25*figP;
    if(ringsRef.current) ringsRef.current.children.forEach((child,i)=>{
      const ph=((t*0.26+i/NR)%1);
      child.scale.setScalar((0.1+ph*6.5)*(0.4+p*0.6));
      ringMats[i].opacity=Math.max(0,(1-ph)*0.65*figP);
    });
    // Linear scan — no easing (biometric rule)
    if(scanRef.current) scanRef.current.position.y = -0.3 + ((t*0.52)%2.8);
  });

  return (
    <>
      <color attach="background" args={['#000C18']} />
      <ambientLight intensity={0.65} color="#203050" />
      <directionalLight position={[5,8,5]} intensity={1.8} color="#A0E0FF" />
      <directionalLight position={[-5,4,-5]} intensity={0.7} color="#00FF66" />
      <pointLight position={[0,1.5,0]} intensity={1.5} color="#4060C0" distance={8} decay={2} />
      <gridHelper args={[12,12,'#0A2040','#041020']} position={[0,-0.7,0]} />
      <RuviewFigure4 mat={mFig} />
      <mesh ref={scanRef} material={mScan} rotation={[Math.PI/2,0,0]}>
        <planeGeometry args={[2.8,2.8]} />
      </mesh>
      <group ref={ringsRef} rotation={[-Math.PI/2,0,0]} position={[0,0.05,0]}>
        {Array.from({length:NR},(_,i)=>(<mesh key={i} geometry={ringGeo} material={ringMats[i]} />))}
      </group>
    </>
  );
}

function RuviewMetrics4({ progress }: { progress: React.MutableRefObject<number> }) {
  const [m,setM]=useState({hr:72,resp:15,conf:94});
  const innerRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const id=setInterval(()=>setM({
      hr:Math.round(68+Math.sin(Date.now()/1400)*6+Math.random()*3),
      resp:Math.round(13+Math.sin(Date.now()/3000)*2),
      conf:Math.round(88+Math.random()*10),
    }),800);
    let raf:number;
    const tick=()=>{
      if(innerRef.current){
        const v=progress.current>0.18;
        innerRef.current.style.opacity=v?'1':'0';
        innerRef.current.style.transform=v?'translateY(0)':'translateY(8px)';
      }
      raf=requestAnimationFrame(tick);
    };
    tick();
    return ()=>{clearInterval(id);cancelAnimationFrame(raf);};
  },[progress]);
  const rows:[string,string,string][]=[
    ['HR',`${m.hr}`,C.orange],['RESP',`${m.resp}`,C.cyan],['CONF',`${m.conf}%`,C.green],
  ];
  return (
    <div style={{position:'absolute',bottom:'0.75rem',left:0,right:0,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
      <div ref={innerRef} style={{
        background:'rgba(0,10,22,0.90)',border:`1px solid ${C.green}`,
        display:'flex',flexWrap:'nowrap',
        opacity:0,transform:'translateY(8px)',
        transition:'opacity 0.4s ease-out,transform 0.4s ease-out',
        fontFamily:"'JetBrains Mono',monospace",
        backdropFilter:'blur(4px)',
      }}>
        <div style={{borderRight:`1px solid ${C.blue}`,padding:'0.4rem 0.6rem',display:'flex',alignItems:'center',gap:'0.35rem'}}>
          <span style={{width:4,height:4,background:C.green,borderRadius:'50%',boxShadow:`0 0 4px ${C.green}`,display:'inline-block'}}/>
          <span style={{color:C.green,fontWeight:700,letterSpacing:'0.14em',fontSize:'0.5rem'}}>RUVIEW</span>
        </div>
        {rows.map(([lbl,val,col])=>(
          <div key={lbl} style={{padding:'0.38rem 0.6rem',borderRight:`1px solid ${C.blue}`}}>
            <div style={{color:C.muted,fontSize:'0.44rem',letterSpacing:'0.1em'}}>{lbl}</div>
            <div style={{color:col,fontWeight:700,fontSize:'0.65rem'}}>{val}</div>
          </div>
        ))}
        <div style={{padding:'0.38rem 0.6rem',display:'flex',alignItems:'center'}}>
          <span style={{color:C.muted,fontSize:'0.44rem'}}>NO CAM</span>
        </div>
      </div>
    </div>
  );
}

function RuviewCard4({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <AnimCard label="04 · RUVIEW" sub="Humanoid · Bloom · WiFi rings · Live metrics">
      <Canvas camera={{position:[0,1.6,4.5],fov:50}} style={{width:'100%',height:'100%'}} gl={{antialias:true}}>
        <RuviewInner4 progress={progress} />
        <EffectComposer>
          <Bloom luminanceThreshold={0.15} intensity={1.2} mipmapBlur levels={4} />
        </EffectComposer>
      </Canvas>
      <RuviewMetrics4 progress={progress} />
      <ProgressBar progress={progress} />
    </AnimCard>
  );
}

// ══════════════════════════════════════════════════════════════════
//  SESSION 4 — 2×2 grid, all 4 visible simultaneously
// ══════════════════════════════════════════════════════════════════

export default function Session4() {
  // Independent timers — staggered so cards are never in sync
  const obraP  = useCardProgress(16);
  const senP   = useCardProgress(12);
  const cobP   = useCardProgress(14);
  const ruvP   = useCardProgress(10);

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, background:'#010810' }}>
      {/* Compact header */}
      <div style={{
        borderBottom:`1px solid ${C.blue}`, padding:'0.35rem 0.8rem',
        display:'flex', alignItems:'center', gap:'0.55rem',
        flexShrink:0, background:'#010A18',
      }}>
        <div style={{ fontFamily:"'Inter Tight',sans-serif", fontWeight:900, fontStyle:'italic', fontSize:'0.85rem', letterSpacing:'-0.02em', whiteSpace:'nowrap', color:C.cream }}>
          FIN<span style={{ color:C.orange }}>//</span>OBRA
        </div>
        <div style={{ width:1, height:11, background:C.blue, flexShrink:0 }} />
        <div style={{ fontSize:'0.5rem', letterSpacing:'0.14em', color:C.orange, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          S4 · FAT LINES · LOD · BLOOM
        </div>
        <div style={{ fontSize:'0.45rem', color:C.muted, whiteSpace:'nowrap', letterSpacing:'0.08em' }}>4 SIMULTÁNEAS</div>
      </div>

      {/* 2×2 grid — all 4 visible at once */}
      <div style={{
        flex:1, display:'grid',
        gridTemplateColumns:'1fr 1fr',
        gridTemplateRows:'1fr 1fr',
        minHeight:0,
        gap:'1px',
        background:C.blue, // gap color = border
      }}>
        <ObraCard4   progress={obraP} />
        <SenalesCard4 progress={senP} />
        <CoberturaCard4 progress={cobP} />
        <RuviewCard4  progress={ruvP} />
      </div>
    </div>
  );
}
