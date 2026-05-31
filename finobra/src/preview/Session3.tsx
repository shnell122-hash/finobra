import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';

const C = {
  void:'#020C1B', orange:'#FF6B00', green:'#00FF66',
  cyan:'#00D4FF', blue:'#2A4A70', cream:'#F7F4EF',
  muted:'#6B7C93', red:'#FF3B30', gold:'#C9933A',
} as const;

function useAutoProgress(dur = 15) {
  const ref = useRef(0);
  useEffect(() => {
    const tl = gsap.timeline({ repeat:-1, yoyo:true });
    tl.to(ref, { current:1, duration:dur, ease:'power1.inOut' }); // principle 5: slow in/out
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
    <div style={{ position:'absolute', bottom:0, left:0, right:0, height:3, background:'rgba(42,74,112,0.3)' }}>
      <div ref={barRef} style={{ height:'100%', background:C.orange, width:'0%' }} />
    </div>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1-t, 2.5);
const clamp   = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ══════════════════════════════════════════════════════════
//  01 · OBRA — World-class building with clipping intra-muro
// ══════════════════════════════════════════════════════════

const NF = 10, FH = 4, BW = 14, BD = 9;

// Cinematic arc — principle 6: arcs not straight lines
const OBRA_CAM = new THREE.CatmullRomCurve3([
  new THREE.Vector3( 38, 32,  38),   // 0.0  high establishing shot
  new THREE.Vector3( 20, 22,  20),   // 0.14 approaching
  new THREE.Vector3(  7, 16,   7),   // 0.28 mid-rise
  new THREE.Vector3(  2, 10, -14),   // 0.50 intra-muro approach (front cut-away)
  new THREE.Vector3( -4,  6, -16),   // 0.65 ground-level cross-section
  new THREE.Vector3(-22, 10,  -4),   // 0.82 side pull-away
  new THREE.Vector3(-30, 22,  10),   // 1.0  final wide shot
]);

const COL_POS: [number, number][] = [
  [-BW/2+0.3, -BD/2+0.3], [BW/2-0.3, -BD/2+0.3],
  [-BW/2+0.3,  BD/2-0.3], [BW/2-0.3,  BD/2-0.3],
  [0,          -BD/2+0.3], [0,          BD/2-0.3],
  [-BW/4,      -BD/2+0.3], [BW/4,      -BD/2+0.3],
  [-BW/4,       BD/2-0.3], [BW/4,       BD/2-0.3],
];

const WORKERS_DEF = [
  {fl:0,x:3,z:2},{fl:0,x:-3,z:-2},{fl:0,x:1,z:3},
  {fl:2,x:4,z:0},{fl:2,x:-4,z:1},
  {fl:5,x:2,z:-2},{fl:5,x:-2,z:2},{fl:5,x:0,z:3},
  {fl:8,x:1,z:0},{fl:8,x:-2,z:-1},
  {fl:9,x:0,z:1},
];

// Organic capsule workers — principle: smooth forms, not robotic boxes
function ObraWorker({ x, y, z, mat }: { x:number; y:number; z:number; mat:THREE.MeshStandardMaterial }) {
  return (
    <group position={[x, y, z]}>
      <mesh material={mat} position={[0, 0.14, 0]} scale={[1, 1.1, 1]}><sphereGeometry args={[0.13,10,10]} /></mesh>
      <mesh material={mat} position={[0,-0.22, 0]}><capsuleGeometry args={[0.08,0.38,4,8]} /></mesh>
      <mesh material={mat} position={[-0.19,-0.12,0]} rotation={[0,0, 0.52]}><capsuleGeometry args={[0.04,0.26,3,6]} /></mesh>
      <mesh material={mat} position={[ 0.19,-0.12,0]} rotation={[0,0,-0.52]}><capsuleGeometry args={[0.04,0.26,3,6]} /></mesh>
      <mesh material={mat} position={[-0.09,-0.64,0]} rotation={[0,0, 0.06]}><capsuleGeometry args={[0.05,0.34,3,6]} /></mesh>
      <mesh material={mat} position={[ 0.09,-0.64,0]} rotation={[0,0,-0.06]}><capsuleGeometry args={[0.05,0.34,3,6]} /></mesh>
    </group>
  );
}

function ObraInner({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const camVec = useRef(new THREE.Vector3(38, 32, 38));

  // Clipping plane sweeps -Z revealing the interior cross-section
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 2), []);

  const mGlass = useMemo(() => new THREE.MeshPhysicalMaterial({
    color:'#3A7A99', transparent:true, opacity:0.18,
    roughness:0.04, metalness:0.92, side:THREE.DoubleSide,
    clippingPlanes:[clipPlane],
  }), [clipPlane]);
  const mSteel = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#5A8FC0', metalness:0.95, roughness:0.12,
    emissive:'#1A3A60', emissiveIntensity:0.4,
  }), []);
  const mBeam = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#FF6B00', emissive:'#CC3300', emissiveIntensity:0.5, metalness:0.7, roughness:0.3,
  }), []);
  const mSlab = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#253242', roughness:0.85, emissive:'#0A1520', emissiveIntensity:0.2,
    clippingPlanes:[clipPlane], transparent:true, opacity:0.92,
  }), [clipPlane]);
  const mCore = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#182535', roughness:0.9, clippingPlanes:[clipPlane],
  }), [clipPlane]);
  const mW1 = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#FF6B00', emissive:'#441100', emissiveIntensity:0.5, roughness:0.6, transparent:true, opacity:0,
  }), []);
  const mW2 = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#F7F4EF', emissive:'#203040', emissiveIntensity:0.3, roughness:0.7, transparent:true, opacity:0,
  }), []);

  const edgeSlab = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW, 0.25, BD)), []);
  const edgeCol  = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.55, FH, 0.55)), []);

  const glassPanels = useMemo<React.ReactElement[]>(() => {
    const els: React.ReactElement[] = [];
    for (let f = 0; f < NF; f++) {
      const fy = f * FH + FH / 2;
      els.push(
        <mesh key={`gf${f}`} material={mGlass} position={[0, fy, -BD/2]}><planeGeometry args={[BW, FH]} /></mesh>,
        <mesh key={`gb${f}`} material={mGlass} position={[0, fy,  BD/2]} rotation={[0,Math.PI,0]}><planeGeometry args={[BW, FH]} /></mesh>,
        <mesh key={`gl${f}`} material={mGlass} position={[-BW/2, fy, 0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[BD, FH]} /></mesh>,
        <mesh key={`gr${f}`} material={mGlass} position={[ BW/2, fy, 0]} rotation={[0, Math.PI/2,0]}><planeGeometry args={[BD, FH]} /></mesh>,
      );
    }
    return els;
  }, [mGlass]);

  useFrame(({ clock }) => {
    const p = progress.current;
    const t = clock.getElapsedTime();
    const pulse = 0.6 + 0.4 * Math.sin(t * 1.8);

    // Camera along arc + lerp follow-through (principle 4)
    OBRA_CAM.getPoint(clamp(p, 0, 1), camVec.current);
    camera.position.lerp(camVec.current, 0.038);
    camera.lookAt(0, NF * FH * 0.42, 0);

    // Clipping plane sweeps through building to reveal cross-section
    const cp = easeOut(clamp((p - 0.18) / 0.55, 0, 1));
    clipPlane.constant = 1.5 - cp * (BD + 5);

    // Workers stagger entrance (design-eng: 40ms apart → here ~4% apart)
    mW1.opacity = easeOut(clamp((p - 0.35) / 0.3, 0, 1));
    mW2.opacity = mW1.opacity * 0.88;
    mBeam.emissiveIntensity  = 0.38 + 0.25 * pulse;
    mSteel.emissiveIntensity = 0.28 + 0.18 * pulse;
  });

  return (
    <>
      <color attach="background" args={['#000B18']} />
      <fog attach="fog" args={['#000B18', 40, 110]} />
      <ambientLight intensity={0.85} color="#405070" />
      <directionalLight position={[15,26,10]} intensity={2.5} color="#E0D0B0" />
      <directionalLight position={[-10,8,-8]} intensity={1.0} color="#FF8040" />
      <directionalLight position={[0,-5,15]}  intensity={0.5} color="#4080C0" />
      <pointLight position={[0,NF*FH*0.5,0]} intensity={1.5} color="#4060C0" distance={30} decay={2} />
      <gridHelper args={[80,40,'#221000','#110800']} position={[0,-0.1,0]} />

      {Array.from({length:NF}, (_,f) => (
        <group key={f} position={[0, f*FH, 0]}>
          <mesh material={mSlab}><boxGeometry args={[BW, 0.25, BD]} /></mesh>
          <lineSegments geometry={edgeSlab}><lineBasicMaterial color="#FF6B00" transparent opacity={0.8} /></lineSegments>
          {COL_POS.map(([cx,cz], ci) => (
            <group key={ci} position={[cx, FH/2, cz]}>
              <mesh material={mSteel}><boxGeometry args={[0.55,FH,0.55]} /></mesh>
              <lineSegments geometry={edgeCol}><lineBasicMaterial color="#4A9AFF" transparent opacity={0.65} /></lineSegments>
            </group>
          ))}
          <mesh material={mBeam} position={[0,FH*0.5,-BD/2+0.15]}><boxGeometry args={[BW,0.2,0.2]} /></mesh>
          <mesh material={mBeam} position={[0,FH*0.5, BD/2-0.15]}><boxGeometry args={[BW,0.2,0.2]} /></mesh>
        </group>
      ))}

      <mesh material={mCore} position={[0, NF*FH/2-0.5, 0]}>
        <boxGeometry args={[2.8, NF*FH+1, 2.8]} />
      </mesh>
      {glassPanels}

      {WORKERS_DEF.map((w,i) => (
        <ObraWorker key={i} x={w.x} y={w.fl*FH+0.8} z={w.z} mat={i%2===0?mW1:mW2} />
      ))}
    </>
  );
}

function ObraCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <Canvas
      camera={{ position:[38,32,38], fov:48 }}
      style={{ width:'100%', height:'100%' }}
      gl={{ antialias:true }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <ObraInner progress={progress} />
    </Canvas>
  );
}

// ══════════════════════════════════════════════════════════
//  02 · SEÑALES — Dual-layer glow + bezier trails + POV
// ══════════════════════════════════════════════════════════

const SEN_NODES = [
  { rx:0.18, ry:0.50, label:'EDGE NODE A', col:'#00FF66' },
  { rx:0.50, ry:0.22, label:'GATEWAY',     col:'#00D4FF' },
  { rx:0.82, ry:0.50, label:'CLOUD SYNC',  col:'#FF6B00' },
  { rx:0.35, ry:0.78, label:'EDGE NODE B', col:'#00FF66' },
  { rx:0.65, ry:0.78, label:'EDGE NODE C', col:'#00FF66' },
  { rx:0.50, ry:0.52, label:'CORE',        col:'#C9933A' },
];

type FastP = { t:number; spd:number; from:number; to:number; cp:[number,number,number,number] };
type SlowP = { x:number; y:number; vx:number; vy:number; age:number; maxAge:number };

function bzPt(t:number,x0:number,y0:number,cx1:number,cy1:number,cx2:number,cy2:number,x1:number,y1:number):[number,number]{
  const m=1-t;
  return [m*m*m*x0+3*m*m*t*cx1+3*m*t*t*cx2+t*t*t*x1, m*m*m*y0+3*m*m*t*cy1+3*m*t*t*cy2+t*t*t*y1];
}
function mkFast():FastP {
  let from=Math.floor(Math.random()*SEN_NODES.length), to=Math.floor(Math.random()*SEN_NODES.length);
  if(to===from) to=(to+1)%SEN_NODES.length;
  return {t:Math.random(),spd:0.007+Math.random()*0.012,from,to,cp:[0.15+Math.random()*0.7,0.1+Math.random()*0.8,0.15+Math.random()*0.7,0.1+Math.random()*0.8]};
}
function mkSlow():SlowP {
  return {x:Math.random(),y:0.9+Math.random()*0.1,vx:(Math.random()-0.5)*0.0007,vy:-0.0002-Math.random()*0.0004,age:Math.random()*100,maxAge:130+Math.random()*100};
}

function SenalesCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const fast: FastP[] = Array.from({length:52}, mkFast);
    const slow: SlowP[] = Array.from({length:32}, mkSlow);
    let raf: number;
    const resize = () => { cv.width = cv.offsetWidth * devicePixelRatio; cv.height = cv.offsetHeight * devicePixelRatio; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const tick = () => {
      const ctx = cv.getContext('2d'); if (!ctx) { raf=requestAnimationFrame(tick); return; }
      const W=cv.width, H=cv.height, p=progress.current, i=0.45+p*0.55;
      // POV persistence — partial clear instead of wipe (principle: trails)
      ctx.fillStyle = `rgba(0,10,24,${0.13+(1-p)*0.07})`; ctx.fillRect(0,0,W,H);
      const px=(r:number)=>r*W, py=(r:number)=>r*H;
      // Dim connection lines
      SEN_NODES.forEach((n1,a) => SEN_NODES.forEach((n2,b) => {
        if(b<=a) return;
        ctx.beginPath(); ctx.moveTo(px(n1.rx),py(n1.ry)); ctx.lineTo(px(n2.rx),py(n2.ry));
        ctx.strokeStyle=`rgba(0,212,255,${0.04+p*0.04})`; ctx.lineWidth=0.6; ctx.stroke();
      }));
      // Node halos + labels
      SEN_NODES.forEach(n => {
        const nx=px(n.rx), ny=py(n.ry);
        const g=ctx.createRadialGradient(nx,ny,0,nx,ny,24*i);
        g.addColorStop(0,n.col+'55'); g.addColorStop(1,n.col+'00');
        ctx.beginPath(); ctx.arc(nx,ny,24*i,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
        ctx.save(); ctx.shadowBlur=14*i; ctx.shadowColor=n.col;
        ctx.beginPath(); ctx.arc(nx,ny,5+i*2,0,Math.PI*2); ctx.fillStyle=n.col; ctx.fill();
        ctx.restore();
        ctx.font=`700 ${Math.round(9+i*2)}px JetBrains Mono,monospace`;
        ctx.fillStyle=n.col; ctx.globalAlpha=0.72+i*0.28;
        ctx.fillText(n.label,nx+14,ny-10); ctx.globalAlpha=1;
      });
      // Fast layer — data packets along bezier paths
      fast.forEach(fp => {
        fp.t += fp.spd*i;
        if(fp.t>1){ Object.assign(fp,mkFast()); fp.t=0; }
        const n1=SEN_NODES[fp.from],n2=SEN_NODES[fp.to];
        const [bx,by]=bzPt(fp.t,px(n1.rx),py(n1.ry),fp.cp[0]*W,fp.cp[1]*H,fp.cp[2]*W,fp.cp[3]*H,px(n2.rx),py(n2.ry));
        ctx.save(); ctx.shadowBlur=10*i; ctx.shadowColor='#00D4FF';
        ctx.beginPath(); ctx.arc(bx,by,2.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,212,255,${0.88*i})`; ctx.fill(); ctx.restore();
      });
      // Slow layer — presence particles floating upward
      slow.forEach(sp => {
        sp.x+=sp.vx; sp.y+=sp.vy; sp.age++;
        if(sp.age>sp.maxAge||sp.y<-0.05||sp.x<-0.05||sp.x>1.05){ Object.assign(sp,mkSlow()); sp.age=0; }
        const alpha=Math.sin(sp.age/sp.maxAge*Math.PI)*0.62*i;
        ctx.save(); ctx.shadowBlur=16*i; ctx.shadowColor='#00FF66';
        ctx.beginPath(); ctx.arc(sp.x*W,sp.y*H,3.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,255,102,${alpha})`; ctx.fill(); ctx.restore();
      });
      raf=requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [progress]);
  return <canvas ref={cvRef} style={{width:'100%',height:'100%',display:'block',background:'#000C1A'}} />;
}

// ══════════════════════════════════════════════════════════
//  03 · COBERTURA — Before/After 38%→100% mesh transition
// ══════════════════════════════════════════════════════════

function CoberturaCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const GW=8, GH=6, MX=0.10, MY=0.15, GRW=1-2*MX, GRH=1-2*MY;
    // Seed "before" state: 38% covered
    const before = new Set<number>();
    while(before.size < Math.floor(GW*GH*0.38)) before.add(Math.floor(Math.random()*GW*GH));
    const all = Array.from({length:GW*GH},(_,idx)=>idx);
    const beforeList = all.filter(idx=>before.has(idx));
    const afterList  = all.filter(idx=>!before.has(idx));
    const packets: {from:number;to:number;t:number;spd:number}[] = [];
    let raf: number;
    const resize=()=>{ cv.width=cv.offsetWidth*devicePixelRatio; cv.height=cv.offsetHeight*devicePixelRatio; };
    resize(); const ro=new ResizeObserver(resize); ro.observe(cv);
    const tick=()=>{
      const ctx=cv.getContext('2d'); if(!ctx){ raf=requestAnimationFrame(tick); return; }
      const W=cv.width,H=cv.height,p=progress.current;
      ctx.fillStyle='#000C1A'; ctx.fillRect(0,0,W,H);
      const nx=(idx:number)=>(MX+(idx%GW)/(GW-1)*GRW)*W;
      const ny=(idx:number)=>(MY+Math.floor(idx/GW)/(GH-1)*GRH)*H;
      const covFrac=clamp(0.38+p*0.62/0.8,0.38,1.0);
      const nExtra=Math.max(0,Math.round(covFrac*GW*GH)-beforeList.length);
      const active=new Set([...beforeList,...afterList.slice(0,nExtra)]);
      // Edges between adjacent covered nodes
      active.forEach(idx=>{
        [idx+1,idx+GW].forEach(j=>{
          if(j>=GW*GH||!active.has(j)) return;
          if(j===idx+1&&Math.floor(idx/GW)!==Math.floor(j/GW)) return;
          ctx.beginPath(); ctx.moveTo(nx(idx),ny(idx)); ctx.lineTo(nx(j),ny(j));
          ctx.strokeStyle=`rgba(0,255,102,${0.28+p*0.32})`; ctx.lineWidth=1.5; ctx.stroke();
        });
      });
      // Uncovered nodes (red)
      for(let idx=0;idx<GW*GH;idx++){
        if(active.has(idx)) continue;
        ctx.beginPath(); ctx.arc(nx(idx),ny(idx),5,0,Math.PI*2);
        ctx.fillStyle=`rgba(255,59,48,${0.20+(1-p)*0.42})`; ctx.fill();
        ctx.beginPath(); ctx.arc(nx(idx),ny(idx),10,0,Math.PI*2);
        ctx.strokeStyle='rgba(255,59,48,0.09)'; ctx.lineWidth=1; ctx.stroke();
      }
      // Covered nodes (green, easeOut entrance)
      active.forEach(idx=>{
        ctx.save(); ctx.shadowBlur=10; ctx.shadowColor='#00FF66';
        ctx.beginPath(); ctx.arc(nx(idx),ny(idx),5,0,Math.PI*2); ctx.fillStyle='#00FF66'; ctx.fill();
        ctx.restore();
      });
      // Traveling packets when nearly complete
      if(p>0.62){
        if(packets.length<20&&Math.random()<0.08){
          const arr=Array.from(active);
          const from=arr[Math.floor(Math.random()*arr.length)];
          const nbrs=[from+1,from-1,from+GW,from-GW].filter(j=>
            j>=0&&j<GW*GH&&active.has(j)&&
            !(j===from+1&&Math.floor(from/GW)!==Math.floor(j/GW))&&
            !(j===from-1&&Math.floor(from/GW)!==Math.floor(j/GW))
          );
          if(nbrs.length) packets.push({from,to:nbrs[Math.floor(Math.random()*nbrs.length)],t:0,spd:0.022+Math.random()*0.028});
        }
        for(let k=packets.length-1;k>=0;k--){
          const pk=packets[k]; pk.t+=pk.spd; if(pk.t>=1){packets.splice(k,1);continue;}
          const bx=nx(pk.from)+(nx(pk.to)-nx(pk.from))*pk.t;
          const by=ny(pk.from)+(ny(pk.to)-ny(pk.from))*pk.t;
          ctx.save(); ctx.shadowBlur=8; ctx.shadowColor='#00D4FF';
          ctx.beginPath(); ctx.arc(bx,by,3.5,0,Math.PI*2); ctx.fillStyle='#00D4FF'; ctx.fill();
          ctx.restore();
        }
      }
      // Coverage counter
      const pct=Math.round(covFrac*100);
      ctx.textAlign='right'; ctx.font=`900 ${Math.round(H*0.068)}px Inter Tight,sans-serif`;
      ctx.fillStyle=pct===100?'#00FF66':pct<65?'#FF3B30':'#FF6B00';
      ctx.fillText(`${pct}%`,W-20,H-20);
      ctx.font=`700 ${Math.round(H*0.022)}px JetBrains Mono,monospace`;
      ctx.fillStyle=pct===100?'rgba(0,255,102,0.85)':'rgba(255,59,48,0.72)';
      ctx.fillText(pct===100?'CERO PUNTOS CIEGOS':`${100-pct}% SIN COBERTURA`,W-20,H-18-H*0.075);
      ctx.textAlign='left'; ctx.font=`700 ${Math.round(H*0.021)}px JetBrains Mono,monospace`;
      ctx.fillStyle='rgba(107,124,147,0.75)';
      ctx.fillText(`COBERTURA RF · ${GW}×${GH} NODOS`,16,22);
      if(p>0.88){
        ctx.fillStyle=`rgba(0,255,102,${(p-0.88)/0.12})`;
        ctx.fillText('EVERY WORKER · EVERY HOUR · EVERY PESO',16,H-18);
      }
      raf=requestAnimationFrame(tick);
    };
    tick();
    return ()=>{ cancelAnimationFrame(raf); ro.disconnect(); };
  }, [progress]);
  return <canvas ref={cvRef} style={{width:'100%',height:'100%',display:'block',background:'#000C1A'}} />;
}

// ══════════════════════════════════════════════════════════
//  04 · RUVIEW — Organic humanoid + WiFi rings + metrics
// ══════════════════════════════════════════════════════════

const N_RINGS = 8;

function RuviewFigure({ mat }: { mat: THREE.MeshStandardMaterial }) {
  const torsoRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    // Breathing — secondary action (principle 7)
    const breathe = 0.97 + 0.03 * Math.sin(clock.getElapsedTime() * 1.05);
    if (torsoRef.current) torsoRef.current.scale.set(breathe, 1, breathe);
  });
  return (
    <group>
      <mesh material={mat} position={[0, 1.92, 0]} scale={[1, 1.08, 1]}><sphereGeometry args={[0.16,12,12]} /></mesh>
      <mesh material={mat} position={[0, 1.65, 0]}><capsuleGeometry args={[0.06,0.18,4,8]} /></mesh>
      <mesh ref={torsoRef} material={mat} position={[0, 1.1, 0]}><capsuleGeometry args={[0.19,0.7,6,12]} /></mesh>
      <mesh material={mat} position={[0, 0.58, 0]}><sphereGeometry args={[0.16,8,8]} /></mesh>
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

function RuviewInner({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const camTarget = useRef(new THREE.Vector3(0, 1.6, 4.5));
  const ringsRef  = useRef<THREE.Group>(null!);
  const scanRef   = useRef<THREE.Mesh>(null!);

  const mFig = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#4A90D9', emissive:'#1A3060', emissiveIntensity:0.7,
    metalness:0.2, roughness:0.65, transparent:true, opacity:0,
  }), []);
  const ringMats = useMemo(() => Array.from({length:N_RINGS}, (_,idx) => new THREE.MeshBasicMaterial({
    color:idx%2===0?'#00FF66':'#00D4FF', transparent:true, opacity:0.55, side:THREE.DoubleSide,
  })), []);
  const mScan = useMemo(() => new THREE.MeshBasicMaterial({
    color:'#00FF66', transparent:true, opacity:0.28, side:THREE.DoubleSide,
  }), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(1.0, 1.06, 64), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime(), p = progress.current;
    // Gentle orbit — principle 6: arc motion
    const angle = t * 0.18, r = 4.5;
    camTarget.current.set(Math.sin(angle)*r, 1.6, Math.cos(angle)*r);
    camera.position.lerp(camTarget.current, 0.022);
    camera.lookAt(0, 1.0, 0);

    const figP = easeOut(clamp((p-0.12)/0.35, 0, 1));
    mFig.opacity = figP * 0.85;
    mScan.opacity = 0.28 * figP;

    // WiFi rings — concentric wave expand
    if (ringsRef.current) ringsRef.current.children.forEach((child, idx) => {
      const ph = ((t*0.28 + idx/N_RINGS) % 1);
      child.scale.setScalar((0.1 + ph*6) * (0.5 + p*0.5));
      ringMats[idx].opacity = Math.max(0, (1-ph)*0.62*figP);
    });

    // Biometric scan: LINEAR sweep — scan lines never decelerate (design-eng rule)
    if (scanRef.current) scanRef.current.position.y = -0.3 + ((t*0.52) % 2.8);
  });

  return (
    <>
      <color attach="background" args={['#000C18']} />
      <ambientLight intensity={0.7} color="#203050" />
      <directionalLight position={[5,8,5]} intensity={2.0} color="#A0E0FF" />
      <directionalLight position={[-5,4,-5]} intensity={0.8} color="#00FF66" />
      <pointLight position={[0,1.5,0]} intensity={1.5} color="#4060C0" distance={8} decay={2} />
      <gridHelper args={[12,12,'#0A2040','#041020']} position={[0,-0.7,0]} />
      <RuviewFigure mat={mFig} />
      {/* Biometric scan plane — linear (not eased) */}
      <mesh ref={scanRef} material={mScan} rotation={[Math.PI/2,0,0]}>
        <planeGeometry args={[2.8, 2.8]} />
      </mesh>
      <group ref={ringsRef} rotation={[-Math.PI/2,0,0]} position={[0,0.05,0]}>
        {Array.from({length:N_RINGS}, (_,idx) => (
          <mesh key={idx} geometry={ringGeo} material={ringMats[idx]} />
        ))}
      </group>
    </>
  );
}

function RuviewMetrics({ progress }: { progress: React.MutableRefObject<number> }) {
  const [m, setM] = useState({ hr:72, resp:15, conf:94 });
  const innerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = setInterval(() => setM({
      hr:   Math.round(68 + Math.sin(Date.now()/1400)*6 + Math.random()*3),
      resp: Math.round(13 + Math.sin(Date.now()/3000)*2),
      conf: Math.round(88 + Math.random()*10),
    }), 700);
    let raf: number;
    const tick = () => {
      if (innerRef.current) {
        const v = progress.current > 0.2;
        innerRef.current.style.opacity = v ? '1' : '0';
        innerRef.current.style.transform = v ? 'translateY(0)' : 'translateY(10px)';
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { clearInterval(id); cancelAnimationFrame(raf); };
  }, [progress]);
  const rows: [string,string,string][] = [
    ['HEART RATE',  `${m.hr} bpm`,   C.orange],
    ['RESPIRATION', `${m.resp} rpm`, C.cyan],
    ['CONFIDENCE',  `${m.conf}%`,    C.green],
  ];
  return (
    <div style={{ position:'absolute', bottom:'1rem', left:0, right:0, display:'flex', justifyContent:'center', pointerEvents:'none' }}>
      <div ref={innerRef} style={{
        background:'rgba(0,10,22,0.92)', border:`1px solid ${C.green}`,
        display:'flex', flexWrap:'wrap', justifyContent:'center',
        opacity:0, transform:'translateY(10px)',
        transition:'opacity 0.4s ease-out, transform 0.4s ease-out',
        fontFamily:"'JetBrains Mono',monospace",
        backdropFilter:'blur(4px)', maxWidth:'95vw',
      }}>
        <div style={{ borderRight:`1px solid ${C.blue}`, padding:'0.5rem 0.85rem', display:'flex', alignItems:'center', gap:'0.4rem', flexShrink:0 }}>
          <span style={{ width:5, height:5, background:C.green, borderRadius:'50%', boxShadow:`0 0 5px ${C.green}`, display:'inline-block' }} />
          <span style={{ color:C.green, fontWeight:700, letterSpacing:'0.15em', fontSize:'0.52rem' }}>RUVIEW</span>
        </div>
        {rows.map(([lbl,val,col]) => (
          <div key={lbl} style={{ padding:'0.45rem 0.8rem', borderRight:`1px solid ${C.blue}` }}>
            <div style={{ color:C.muted, fontSize:'0.48rem', letterSpacing:'0.12em', marginBottom:'0.1rem' }}>{lbl}</div>
            <div style={{ color:col, fontWeight:700, fontSize:'0.72rem' }}>{val}</div>
          </div>
        ))}
        <div style={{ padding:'0.45rem 0.8rem', display:'flex', alignItems:'center' }}>
          <span style={{ color:C.muted, fontSize:'0.48rem', letterSpacing:'0.06em' }}>NO CAMERA · NO PRIVACY</span>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
//  SESSION 3 — 4-tab premium animation viewer
// ══════════════════════════════════════════════════════════

const S3_TABS = [
  { id:0, label:'01 · OBRA',      desc:'World-class building · Clipping planes · Catmull-Rom fly-through' },
  { id:1, label:'02 · SEÑALES',   desc:'Dual-layer glow · Bezier trails · POV persistence' },
  { id:2, label:'03 · COBERTURA', desc:'38%→100% coverage · Before/After mesh · Traveling packets' },
  { id:3, label:'04 · RUVIEW',    desc:'Organic humanoid · WiFi rings · Live biometrics · Responsive' },
];

export default function Session3() {
  const [tab, setTab] = useState(0);
  const progress = useAutoProgress(15);

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, background:C.void, color:C.cream, fontFamily:"'JetBrains Mono',monospace" }}>
      {/* Compact header */}
      <div style={{ borderBottom:`1px solid ${C.blue}`, padding:'0.4rem 1rem', display:'flex', alignItems:'center', gap:'0.6rem', flexShrink:0, background:'#010A18' }}>
        <div style={{ fontFamily:"'Inter Tight',sans-serif", fontWeight:900, fontStyle:'italic', fontSize:'0.9rem', letterSpacing:'-0.02em', whiteSpace:'nowrap' }}>
          FIN<span style={{ color:C.orange }}>//</span>OBRA
        </div>
        <div style={{ width:1, height:12, background:C.blue, flexShrink:0 }} />
        <div style={{ fontSize:'0.52rem', letterSpacing:'0.14em', color:C.orange, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          S3 · ANIMACIONES PREMIUM
        </div>
        <div style={{ fontSize:'0.48rem', color:C.muted, whiteSpace:'nowrap' }}>AUTO · 15s</div>
      </div>

      {/* Tab bar */}
      <div style={{ borderBottom:`1px solid ${C.blue}`, background:'#001020', padding:'0 0.5rem', display:'flex', flexShrink:0, overflowX:'auto' }}>
        {S3_TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} title={t.desc} style={{
            background:'transparent', border:'none',
            borderBottom: tab===t.id ? `2px solid ${C.orange}` : '2px solid transparent',
            color: tab===t.id ? C.cream : C.muted,
            fontFamily:"'JetBrains Mono',monospace", fontSize:'0.6rem',
            fontWeight: tab===t.id ? 700 : 400, letterSpacing:'0.1em',
            padding:'0.55rem 0.85rem', cursor:'pointer',
            whiteSpace:'nowrap', transition:'color 0.12s',
          }}>{t.label}</button>
        ))}
      </div>

      {/* Scene area — each tab fills remaining space */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>
        {tab === 0 && (
          <div style={{ flex:1, position:'relative', minHeight:0 }}>
            <ObraCanvas progress={progress} />
            <ProgressBar progress={progress} />
          </div>
        )}
        {tab === 1 && (
          <div style={{ flex:1, position:'relative', minHeight:0 }}>
            <SenalesCanvas progress={progress} />
            <ProgressBar progress={progress} />
          </div>
        )}
        {tab === 2 && (
          <div style={{ flex:1, position:'relative', minHeight:0 }}>
            <CoberturaCanvas progress={progress} />
            <ProgressBar progress={progress} />
          </div>
        )}
        {tab === 3 && (
          <div style={{ flex:1, position:'relative', minHeight:0 }}>
            <Canvas camera={{ position:[0,1.6,4.5], fov:50 }} style={{ width:'100%', height:'100%' }} gl={{ antialias:true }}>
              <RuviewInner progress={progress} />
            </Canvas>
            <RuviewMetrics progress={progress} />
            <ProgressBar progress={progress} />
          </div>
        )}
      </div>
    </div>
  );
}
