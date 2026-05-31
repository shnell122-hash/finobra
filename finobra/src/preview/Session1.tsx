import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';

// ── Design tokens ────────────────────────────────────────
const C = {
  void:   '#020C1B',
  orange: '#FF6B00',
  green:  '#00FF66',
  cyan:   '#00D4FF',
  blue:   '#2A4A70',
  cream:  '#F7F4EF',
  muted:  '#6B7C93',
  red:    '#FF3B30',
};

// ── Auto-progress hook (GSAP, no re-renders) ─────────────
function useAutoProgress(duration = 11) {
  const ref = useRef(0);
  useEffect(() => {
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(ref, { current: 1, duration, ease: 'power1.inOut' });
    return () => { tl.kill(); };
  }, [duration]);
  return ref;
}

// ── Progress bar (DOM mutation, no re-renders) ───────────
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
//  TAB 1 — OBRA: Immersive fly-through
// ═══════════════════════════════════════════════════════

const BW = 9, BD = 6, FLOOR_H = 3.5, N_FLOORS = 4;

// Arc camera path: exterior overview → approach → inside top → ground level
const CAM_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(22, 16, 22),
  new THREE.Vector3(13, 12, 13),
  new THREE.Vector3(6, 10, 6),
  new THREE.Vector3(1.5, 13, 1.5),
  new THREE.Vector3(0, 12, 0),
  new THREE.Vector3(0, 7, 0),
  new THREE.Vector3(0, 3.5, 0),
  new THREE.Vector3(-1.5, 1, 2),
]);

// Module-level materials (no re-creation)
const M_COL  = new THREE.MeshStandardMaterial({ color:'#5A8FC0', emissive:'#1A3A60', emissiveIntensity:0.7, metalness:0.85, roughness:0.25 });
const M_SLAB = new THREE.MeshStandardMaterial({ color:'#8AABCC', roughness:0.8, transparent:true, opacity:0.18, depthWrite:false, side:THREE.DoubleSide });
const M_BEAM = new THREE.MeshStandardMaterial({ color:'#FF6B00', emissive:'#CC3300', emissiveIntensity:0.5, metalness:0.6, roughness:0.4 });

const COL_LAYOUT: [number,number][] = [[-4,0],[-4,1],[4,0],[4,1],[-4,2],[4,2],[-4,3],[4,3]];
const WORKERS: [number,number,number,string][] = [
  [2,3,1,'#FF6B00'], [-2,3,-1,'#F7F4EF'], [0,3,2,'#FF6B00'],
  [2,2,-1,'#F7F4EF'], [-2,2,1,'#FF6B00'], [1,2,-2,'#F7F4EF'],
  [2,1,2,'#FF6B00'], [-1,1,1,'#F7F4EF'],
  [0,0,0,'#FF6B00'], [-2,0,2,'#F7F4EF'], [2,0,-2,'#FF6B00'],
];

function Worker({ x, floor, z, color }: { x:number; floor:number; z:number; color:string }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color, emissive: color === '#FF6B00' ? '#441100' : '#203040', emissiveIntensity: 0.45,
  }), [color]);
  const y = floor * FLOOR_H + 0.85;
  return (
    <group position={[x, y, z]}>
      <mesh material={mat} position={[0,0.14,0]}><sphereGeometry args={[0.12,8,8]} /></mesh>
      <mesh material={mat} position={[0,-0.2,0]}><cylinderGeometry args={[0.07,0.07,0.5,7]} /></mesh>
      <mesh material={mat} position={[-0.18,-0.12,0]} rotation={[0,0,0.6]}><cylinderGeometry args={[0.04,0.04,0.28,6]} /></mesh>
      <mesh material={mat} position={[0.18,-0.12,0]} rotation={[0,0,-0.6]}><cylinderGeometry args={[0.04,0.04,0.28,6]} /></mesh>
      <mesh material={mat} position={[-0.1,-0.6,0]} rotation={[0,0,0.08]}><cylinderGeometry args={[0.05,0.04,0.4,6]} /></mesh>
      <mesh material={mat} position={[0.1,-0.6,0]} rotation={[0,0,-0.08]}><cylinderGeometry args={[0.05,0.04,0.4,6]} /></mesh>
    </group>
  );
}

// Secondary action: data particles flowing upward through structure
function DataParticles() {
  const ref = useRef<THREE.Points>(null!);
  const N = 180;
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const spd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i*3]   = (Math.random()-0.5) * BW * 0.85;
      pos[i*3+1] = Math.random() * N_FLOORS * FLOOR_H;
      pos[i*3+2] = (Math.random()-0.5) * BD * 0.85;
      spd[i]     = 0.022 + Math.random() * 0.028;
    }
    return [pos, spd];
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    const maxH = N_FLOORS * FLOOR_H + 1;
    for (let i = 0; i < N; i++) {
      arr[i*3+1] += speeds[i];
      if (arr[i*3+1] > maxH) {
        arr[i*3+1] = -0.5;
        arr[i*3]   = (Math.random()-0.5) * BW * 0.85;
        arr[i*3+2] = (Math.random()-0.5) * BD * 0.85;
      }
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={N} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#00FF66" size={0.09} transparent opacity={0.65} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

// Principle 4: camera lerps to target (follow-through feel)
// Principle 6: CatmullRomCurve3 = arc movement, not straight lines
function ObraCamera({ progress }: { progress: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3());
  useFrame(() => {
    CAM_CURVE.getPoint(Math.max(0, Math.min(1, progress.current)), target.current);
    camera.position.lerp(target.current, 0.042);
    camera.lookAt(0, N_FLOORS * FLOOR_H * 0.44, 0);
  });
  return null;
}

function ObraBuilding() {
  const groupRef = useRef<THREE.Group>(null!);
  const slabEdge = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW, 0.2, BD)), []);
  const colEdge  = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.45, FLOOR_H, 0.45)), []);

  // Slow ambient rotation — always present as a base loop
  useFrame(() => { if (groupRef.current) groupRef.current.rotation.y += 0.0003; });

  return (
    <group ref={groupRef}>
      <gridHelper args={[22, 18, '#441A00', '#220D00']} position={[0,-0.05,0]} />
      {Array.from({length: N_FLOORS}, (_,f) => (
        <group key={f} position={[0, f*FLOOR_H, 0]}>
          <mesh material={M_SLAB} position={[0,0.1,0]}><boxGeometry args={[BW,0.2,BD]} /></mesh>
          <lineSegments geometry={slabEdge} position={[0,0.1,0]}>
            <lineBasicMaterial color="#FF6B00" transparent opacity={0.9} />
          </lineSegments>
          {COL_LAYOUT.map(([xr,zr],ci) => {
            const z = (zr===0?-1:1)*BD*0.5;
            return (
              <group key={ci} position={[xr,0,z]}>
                <mesh material={M_COL}><boxGeometry args={[0.45,FLOOR_H,0.45]} /></mesh>
                <lineSegments geometry={colEdge}>
                  <lineBasicMaterial color="#4A9AFF" transparent opacity={0.85} />
                </lineSegments>
              </group>
            );
          })}
          {([-BD/2+0.2, BD/2-0.2] as number[]).map((bz,bi) => (
            <mesh key={bi} material={M_BEAM} position={[0,FLOOR_H*0.5,bz]}>
              <boxGeometry args={[BW,0.16,0.16]} />
            </mesh>
          ))}
        </group>
      ))}
      {WORKERS.map(([x,fl,z,col],i) => <Worker key={i} x={x} floor={fl} z={z} color={col} />)}
      <DataParticles />
    </group>
  );
}

function ObraScene({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <Canvas camera={{ position:[22,16,22], fov:52 }} style={{ width:'100%', height:'100%' }} gl={{ antialias:true }}>
      <color attach="background" args={['#001020']} />
      <fog attach="fog" args={['#001020',30,85]} />
      <ambientLight intensity={1.1} color="#5070A0" />
      <directionalLight position={[10,20,10]} intensity={2.2} color="#E0D8C8" />
      <directionalLight position={[-8,6,-8]} intensity={0.8} color="#FF8040" />
      <directionalLight position={[0,-5,10]} intensity={0.35} color="#4080C0" />
      <pointLight position={[0,N_FLOORS*FLOOR_H*0.5,0]} intensity={1.2} color="#4060C0" distance={20} decay={2} />
      <ObraBuilding />
      <ObraCamera progress={progress} />
    </Canvas>
  );
}

// ═══════════════════════════════════════════════════════
//  TAB 2 — SEÑALES: Glow particles with persistence
// ═══════════════════════════════════════════════════════

interface Packet {
  x0:number; y0:number; cpx:number; cpy:number; x1:number; y1:number;
  t:number; speed:number; sz:number; col:0|1|2;
}

function bzP(t:number, p0:number, cp:number, p1:number) {
  const s=1-t; return s*s*p0+2*s*t*cp+t*t*p1;
}

function mkPacket(W:number, H:number): Packet {
  const left = Math.random()>0.5;
  const y0 = H*(0.05+Math.random()*0.88);
  const y1 = y0+(Math.random()-0.5)*H*0.4;
  const col: 0|1|2 = Math.random()<0.1?1:Math.random()<0.08?2:0;
  return {
    x0:left?-8:W+8, y0,
    cpx:W*(0.15+Math.random()*0.7),
    cpy:(y0+y1)/2+(Math.random()-0.5)*220,
    x1:left?W+8:-8, y1,
    t:Math.random(),
    speed:0.002+Math.random()*0.0035,
    sz:1.5+Math.random()*2.5,
    col,
  };
}

const HUB = [[0.08,0.15],[0.92,0.2],[0.15,0.55],[0.85,0.62],[0.5,0.1],[0.5,0.88]];
const PCOL_STR = ['rgba(0,255,102,','rgba(255,107,0,','rgba(0,212,255,'];
const HUB_LABELS = ['EDGE-01','EDGE-02','EDGE-03','EDGE-04','GATEWAY','SINK'];

function SignalsCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio||1;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W*dpr; canvas.height = H*dpr;
    ctx.scale(dpr, dpr);

    const pkts: Packet[] = Array.from({length:55}, ()=>mkPacket(W,H));
    let frame=0, raf:number;

    // Initial clear
    ctx.fillStyle = '#010A14'; ctx.fillRect(0,0,W,H);

    const draw = () => {
      frame++;
      const p = progress.current;

      // Persistence-of-vision clear (creates glow trails — principle 7 secondary action)
      ctx.fillStyle = 'rgba(1,10,20,0.16)';
      ctx.fillRect(0,0,W,H);

      // Hub glow + labels
      HUB.forEach(([xr,yr],i) => {
        const hx=xr*W, hy=yr*H;
        const pulse = 0.5+0.5*Math.sin(frame*0.022+i*1.1);
        const r = 3+pulse*3.5;

        const g = ctx.createRadialGradient(hx,hy,0,hx,hy,r*6);
        g.addColorStop(0,`rgba(0,255,102,${0.22*pulse})`);
        g.addColorStop(1,'rgba(0,255,102,0)');
        ctx.fillStyle=g;
        ctx.beginPath(); ctx.arc(hx,hy,r*6,0,Math.PI*2); ctx.fill();

        // Glow core dot
        ctx.shadowColor='#00FF66'; ctx.shadowBlur=10;
        ctx.globalAlpha=0.7+0.3*pulse;
        ctx.fillStyle='#00FF66';
        ctx.beginPath(); ctx.arc(hx,hy,r*0.75,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0; ctx.globalAlpha=1;

        // Label
        ctx.font='600 8px "JetBrains Mono",monospace';
        ctx.fillStyle=`rgba(0,255,102,${0.4+0.2*pulse})`;
        ctx.fillText(HUB_LABELS[i], hx+10, hy+3);
      });

      // Ghost path lines (faint bezier routes — principle 3 staging)
      pkts.forEach(pk => {
        ctx.strokeStyle='rgba(0,255,102,0.025)';
        ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.moveTo(pk.x0,pk.y0);
        ctx.quadraticCurveTo(pk.cpx,pk.cpy,pk.x1,pk.y1);
        ctx.stroke();
      });

      // Mesh between nearby hubs
      HUB.forEach(([ax,ay],i)=>{
        HUB.forEach(([bx,by],j)=>{
          if(j<=i||Math.hypot(ax-bx,ay-by)>0.5) return;
          const pl=0.25+0.2*Math.sin(frame*0.016+i);
          ctx.setLineDash([5,9]);
          ctx.strokeStyle=`rgba(0,255,102,${pl*0.2})`;
          ctx.lineWidth=1;
          ctx.beginPath(); ctx.moveTo(ax*W,ay*H); ctx.lineTo(bx*W,by*H); ctx.stroke();
          ctx.setLineDash([]);
        });
      });

      // Cloud sync label (top center)
      ctx.font='700 10px "JetBrains Mono",monospace';
      ctx.fillStyle='rgba(0,212,255,0.5)';
      ctx.textAlign='center';
      ctx.fillText('☁  CLOUD SYNC', W/2, 22);
      ctx.textAlign='left';

      // Data packets with glow
      pkts.forEach((pk,idx) => {
        const speedMult = 1 + p * 1.8; // faster at high progress
        pk.t += pk.speed * speedMult;
        if (pk.t>=1) { Object.assign(pkts[idx],mkPacket(W,H)); pkts[idx].t=0; return; }
        const x=bzP(pk.t,pk.x0,pk.cpx,pk.x1);
        const y=bzP(pk.t,pk.y0,pk.cpy,pk.y1);
        const fade=pk.t<0.07?pk.t/0.07:pk.t>0.88?(1-pk.t)/0.12:1;
        const c=PCOL_STR[pk.col];

        // Halo
        ctx.globalAlpha=fade*0.15;
        ctx.fillStyle=c+'1)';
        ctx.beginPath(); ctx.arc(x,y,pk.sz*4,0,Math.PI*2); ctx.fill();

        // Core with glow
        ctx.shadowColor = pk.col===0?'#00FF66':pk.col===1?'#FF6B00':'#00D4FF';
        ctx.shadowBlur = 6;
        ctx.globalAlpha=fade*0.7;
        ctx.fillStyle=c+'1)';
        ctx.beginPath(); ctx.arc(x,y,pk.sz,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0;
        ctx.globalAlpha=1;
      });

      // Speed indicator
      ctx.font='400 9px "JetBrains Mono",monospace';
      ctx.fillStyle='rgba(107,124,147,0.7)';
      ctx.fillText(`PACKETS/S  ${Math.round(55 + p * 80)}`, 14, H-14);

      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  }, [progress]);

  return <canvas ref={ref} style={{ width:'100%', height:'100%', display:'block' }} />;
}

// ═══════════════════════════════════════════════════════
//  TAB 3 — COBERTURA: Progressive mesh reveal
// ═══════════════════════════════════════════════════════

const ANTES_N = [[0.28,0.28],[0.72,0.28],[0.2,0.62],[0.72,0.68],[0.5,0.5]];
const AHORA_N = [
  [0.5,0.5],[0.2,0.2],[0.8,0.2],[0.2,0.8],[0.8,0.8],
  [0.5,0.14],[0.5,0.86],[0.14,0.5],[0.86,0.5],
];
const AHORA_EDGES = [
  [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],
  [1,5],[1,7],[2,5],[2,8],[3,6],[3,7],[4,6],[4,8],
];

interface NetParticle { edge:number; t:number; speed:number; }

function CoberturaCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio||1;
    const fullW = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = fullW*dpr; canvas.height = H*dpr;
    ctx.scale(dpr,dpr);
    const W = fullW/2;

    const netPkts: NetParticle[] = [];
    let frame=0, raf:number;

    const drawSide = (isAntes:boolean) => {
      const ox = isAntes ? 0 : W;
      const p  = progress.current;

      ctx.fillStyle = isAntes?'#0C0C0C':'#030D18';
      ctx.fillRect(ox,0,W,H);

      // Grid
      ctx.strokeStyle = isAntes?'rgba(50,50,50,0.3)':'rgba(26,48,80,0.4)';
      ctx.lineWidth=0.5;
      for(let x=0;x<=W;x+=30){ctx.beginPath();ctx.moveTo(ox+x,0);ctx.lineTo(ox+x,H);ctx.stroke();}
      for(let y=0;y<=H;y+=30){ctx.beginPath();ctx.moveTo(ox,y);ctx.lineTo(ox+W,y);ctx.stroke();}

      ctx.strokeStyle=isAntes?'#2A2A2A':'#1A3050';
      ctx.lineWidth=1.5;
      ctx.strokeRect(ox+W*0.08,H*0.08,W*0.84,H*0.84);

      if (isAntes) {
        // Isolated red nodes — no connections
        ANTES_N.forEach(([nx,ny]) => {
          const px=ox+nx*W, py=ny*H;
          ctx.beginPath(); ctx.arc(px,py,24,0,Math.PI*2);
          ctx.strokeStyle='rgba(255,59,48,0.18)'; ctx.lineWidth=1.5; ctx.stroke();
          ctx.beginPath(); ctx.arc(px,py,12,0,Math.PI*2);
          ctx.strokeStyle='rgba(255,59,48,0.35)'; ctx.lineWidth=1; ctx.stroke();
          ctx.fillStyle='rgba(255,59,48,0.9)';
          ctx.beginPath(); ctx.arc(px,py,4.5,0,Math.PI*2); ctx.fill();
          // X mark
          ctx.strokeStyle='rgba(255,59,48,0.55)'; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.moveTo(px-7,py-7); ctx.lineTo(px+7,py+7); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(px+7,py-7); ctx.lineTo(px-7,py+7); ctx.stroke();
        });
        ctx.font='700 10px "JetBrains Mono",monospace';
        ctx.fillStyle='#3A3A3A'; ctx.fillText('ANTES',ox+14,22);
        ctx.font='400 8px "JetBrains Mono",monospace';
        ctx.fillStyle='rgba(255,59,48,0.7)'; ctx.fillText('62% PUNTOS CIEGOS',ox+14,36);

      } else {
        // Progressive mesh — driven by progress
        const nodeThresh  = 0.30;
        const edgeThresh  = 0.70;
        const pktThresh   = 0.88;

        // Phase 1: nodes appear (0 → nodeThresh)
        AHORA_N.forEach(([nx,ny],i) => {
          const nodeProg = Math.max(0, Math.min((p - i*(nodeThresh/(AHORA_N.length))) / 0.06, 1));
          if (nodeProg <= 0) return;
          const px=ox+nx*W, py=ny*H;
          const r = nodeProg * Math.min(W,H) * 0.18;
          const g = ctx.createRadialGradient(px,py,0,px,py,r);
          g.addColorStop(0,`rgba(0,255,102,${0.14*nodeProg})`);
          g.addColorStop(1,'rgba(0,255,102,0)');
          ctx.fillStyle=g;
          ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
          const pulse=0.7+0.3*Math.sin(frame*0.05+i*0.9);
          ctx.shadowColor='#00FF66'; ctx.shadowBlur=8;
          ctx.fillStyle=`rgba(0,255,102,${nodeProg*pulse})`;
          ctx.beginPath(); ctx.arc(px,py,4.5*nodeProg,0,Math.PI*2); ctx.fill();
          ctx.shadowBlur=0;
        });

        // Phase 2: edges appear (nodeThresh → edgeThresh)
        AHORA_EDGES.forEach(([ai,bi],ei) => {
          const start = nodeThresh + ei*(edgeThresh-nodeThresh)/AHORA_EDGES.length;
          const edgeProg = Math.max(0, Math.min((p-start)/0.06, 1));
          if (edgeProg<=0) return;
          const [ax,ay]=AHORA_N[ai]; const [bx,by]=AHORA_N[bi];
          ctx.strokeStyle=`rgba(0,255,102,${edgeProg*0.4})`;
          ctx.lineWidth=1.5;
          ctx.beginPath();
          ctx.moveTo(ox+ax*W, ay*H);
          ctx.lineTo(ox+bx*W, by*H);
          ctx.stroke();
        });

        // Phase 3: traveling particles on active edges (pktThresh → 1.0)
        if (p > pktThresh) {
          // Spawn packets on active edges
          if (frame%8===0 && netPkts.length < 30) {
            const activeEdges = AHORA_EDGES.filter((_,ei) => {
              const start = nodeThresh + ei*(edgeThresh-nodeThresh)/AHORA_EDGES.length;
              return p > start+0.06;
            });
            if (activeEdges.length>0) {
              const edge = Math.floor(Math.random()*activeEdges.length);
              netPkts.push({ edge, t:0, speed:0.012+Math.random()*0.01 });
            }
          }
          for (let i=netPkts.length-1; i>=0; i--) {
            const pk = netPkts[i];
            pk.t += pk.speed;
            if (pk.t>=1) { netPkts.splice(i,1); continue; }
            const [ai,bi]=AHORA_EDGES[pk.edge];
            const [ax,ay]=AHORA_N[ai]; const [bx,by]=AHORA_N[bi];
            const px=ox+ax*W+(bx-ax)*W*pk.t;
            const py=ay*H+(by-ay)*H*pk.t;
            ctx.shadowColor='#00FF66'; ctx.shadowBlur=6;
            ctx.fillStyle='rgba(0,255,102,0.9)';
            ctx.beginPath(); ctx.arc(px,py,3,0,Math.PI*2); ctx.fill();
            ctx.shadowBlur=0;
          }
        }

        // Animated coverage counter
        const pct = Math.round(p * 100);
        ctx.font='700 10px "JetBrains Mono",monospace';
        ctx.fillStyle='#2A4A70'; ctx.fillText('AHORA',ox+14,22);
        ctx.font='400 8px "JetBrains Mono",monospace';
        ctx.fillStyle='rgba(0,255,102,0.8)';
        ctx.fillText(`COBERTURA: ${pct}%`, ox+14, 36);

        if (p>0.85) {
          ctx.font='700 9px "JetBrains Mono",monospace';
          ctx.fillStyle='rgba(0,255,102,0.6)';
          ctx.textAlign='center';
          ctx.fillText('SENSOR MESH COMPLETO', ox+W/2, H-14);
          ctx.textAlign='left';
        }
      }
    };

    const draw = () => {
      frame++;
      ctx.clearRect(0,0,fullW,H);
      drawSide(true);
      drawSide(false);
      ctx.strokeStyle='#2A4A70'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W,H); ctx.stroke();
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  }, [progress]);

  return <canvas ref={ref} style={{ width:'100%', height:'100%', display:'block' }} />;
}

// ═══════════════════════════════════════════════════════
//  TAB 4 — RUVIEW: WiFi sensing visualization
// ═══════════════════════════════════════════════════════

// WiFi rings expanding outward in horizontal plane
function WiFiRings() {
  const COUNT = 7;
  const groupRef = useRef<THREE.Group>(null!);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.88, 1.0, 72), []);
  const mats = useMemo(() => Array.from({length:COUNT}, (_,i) =>
    new THREE.MeshBasicMaterial({
      color: i%2===0 ? '#00FF66' : '#00D4FF',
      transparent: true, opacity: 0.45, side: THREE.DoubleSide,
    })
  ), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      const phase = ((t * 0.38 + i/COUNT) % 1);
      child.scale.setScalar(0.1 + phase * 7);
      mats[i].opacity = Math.max(0, (1 - phase) * 0.48);
    });
  });

  return (
    <group ref={groupRef} rotation={[-Math.PI/2,0,0]} position={[0,0.08,0]}>
      {Array.from({length:COUNT}, (_,i) => (
        <mesh key={i} geometry={ringGeo} material={mats[i]} />
      ))}
    </group>
  );
}

// Detected person figure with breathing + glow
function DetectedFigure() {
  const bodyMat = useMemo(() => new THREE.MeshStandardMaterial({
    color:'#00FF66', emissive:'#004422', emissiveIntensity:0.7, roughness:0.4,
  }), []);
  const glowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color:'#00FF66', transparent:true, opacity:0.18,
  }), []);
  const headRef = useRef<THREE.Mesh>(null!);
  const bodyRef = useRef<THREE.Mesh>(null!);

  // Principle 7: breathing is secondary action while detection pulses
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Breathing: chest expands ~0.15s period (simulated as ~3s loop)
    const breath = 1 + 0.06 * Math.sin(t * 2.1);
    if (bodyRef.current) bodyRef.current.scale.set(breath, 1, breath);
    // Detection pulse
    bodyMat.emissiveIntensity = 0.5 + 0.45 * Math.abs(Math.sin(t * 1.6));
  });

  return (
    <group position={[0, 1.5, 0]}>
      <mesh ref={headRef} material={bodyMat} position={[0,0.82,0]}>
        <sphereGeometry args={[0.2,12,12]} />
      </mesh>
      {/* Glow halo on head */}
      <mesh material={glowMat} position={[0,0.82,0]}>
        <sphereGeometry args={[0.38,12,12]} />
      </mesh>
      <mesh ref={bodyRef} material={bodyMat} position={[0,0.22,0]}>
        <cylinderGeometry args={[0.13,0.1,0.72,10]} />
      </mesh>
      <mesh material={bodyMat} position={[-0.22,0.3,0]} rotation={[0,0,0.5]}>
        <cylinderGeometry args={[0.05,0.04,0.38,7]} />
      </mesh>
      <mesh material={bodyMat} position={[0.22,0.3,0]} rotation={[0,0,-0.5]}>
        <cylinderGeometry args={[0.05,0.04,0.38,7]} />
      </mesh>
      <mesh material={bodyMat} position={[-0.12,-0.32,0]} rotation={[0,0,0.1]}>
        <cylinderGeometry args={[0.06,0.05,0.52,7]} />
      </mesh>
      <mesh material={bodyMat} position={[0.12,-0.32,0]} rotation={[0,0,-0.1]}>
        <cylinderGeometry args={[0.06,0.05,0.52,7]} />
      </mesh>
    </group>
  );
}

function RuViewScene() {
  return (
    <Canvas camera={{ position:[0,7,7], fov:52 }} style={{ width:'100%', height:'100%' }} gl={{ antialias:true }}>
      <color attach="background" args={['#000A14']} />
      <fog attach="fog" args={['#000A14',15,40]} />
      <ambientLight intensity={0.25} color="#001040" />
      <pointLight position={[0,6,0]} intensity={2} color="#00FF66" distance={18} decay={2} />
      <directionalLight position={[5,5,5]} intensity={0.5} color="#4080FF" />
      <directionalLight position={[-5,3,-3]} intensity={0.3} color="#004422" />
      <WiFiRings />
      <DetectedFigure />
      {/* Ground */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}>
        <planeGeometry args={[14,14]} />
        <meshStandardMaterial color="#000A14" metalness={0.1} roughness={0.95} />
      </mesh>
      <gridHelper args={[14,14,'#001540','#000E28']} />
      {/* Vertical detection beam */}
      <mesh position={[0,3,0]}>
        <cylinderGeometry args={[0.04,0.04,6,8]} />
        <meshBasicMaterial color="#00FF66" transparent opacity={0.12} />
      </mesh>
    </Canvas>
  );
}

// Metrics overlay — updates via setInterval, DOM-based (no Three.js)
function MetricsOverlay({ progress }: { progress: React.MutableRefObject<number> }) {
  const [m, setM] = useState({ hr:72, resp:15, conf:94, persons:1 });
  useEffect(() => {
    const id = setInterval(() => {
      const p = progress.current;
      setM({
        hr:   Math.round(70 + Math.sin(Date.now()/1500)*5 + Math.random()*3),
        resp: Math.round(14 + Math.sin(Date.now()/3200)*2 + Math.random()),
        conf: Math.round(90 + Math.random()*8),
        persons: Math.round(1 + p * 3),
      });
    }, 750);
    return () => clearInterval(id);
  }, [progress]);

  const rows: [string,string,string,number][] = [
    ['HEART RATE', `${m.hr} bpm`, '#FF6B00', (m.hr-60)/45],
    ['RESPIRATION', `${m.resp} rpm`, '#00D4FF', m.resp/25],
    ['CONFIDENCE', `${m.conf}%`, '#00FF66', m.conf/100],
    ['PERSONS DET.', `${m.persons}`, '#F7F4EF', m.persons/4],
  ];

  return (
    <div style={{
      position:'absolute', top:'1rem', right:'1rem',
      background:'rgba(0,10,22,0.92)',
      border:'1px solid rgba(0,255,102,0.4)',
      padding:'1rem 1.2rem',
      fontFamily:"'JetBrains Mono',monospace",
      fontSize:'0.62rem',
      minWidth:185,
      backdropFilter:'blur(4px)',
    }}>
      <div style={{ color:'#00FF66', fontWeight:700, letterSpacing:'0.18em', marginBottom:'0.8rem', fontSize:'0.58rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
        <span style={{ display:'inline-block', width:6, height:6, background:'#00FF66', borderRadius:'50%', animation:'none', boxShadow:'0 0 6px #00FF66' }} />
        RUVIEW LIVE
      </div>
      {rows.map(([label,value,color,bar]) => (
        <div key={label} style={{ marginBottom:'0.6rem' }}>
          <div style={{ color:C.muted, fontSize:'0.52rem', letterSpacing:'0.14em', marginBottom:'0.18rem' }}>{label}</div>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <div style={{ flex:1, height:2, background:'#001428', overflow:'hidden' }}>
              <div style={{ width:`${Math.max(0,Math.min(1,bar))*100}%`, height:'100%', background:color, transition:'width 0.5s ease-out' }} />
            </div>
            <span style={{ color, fontWeight:700, fontSize:'0.7rem', minWidth:60, textAlign:'right' }}>{value}</span>
          </div>
        </div>
      ))}
      <div style={{ marginTop:'0.5rem', fontSize:'0.5rem', color:'rgba(42,74,112,0.9)', letterSpacing:'0.1em', borderTop:'1px solid #1A3050', paddingTop:'0.4rem' }}>
        RF SENSING · NO CAMERA · NO PRIVACY
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  SESSION 1 — Main component
// ═══════════════════════════════════════════════════════

const S1_TABS = [
  { id:'obra',      label:'01 · OBRA',      desc:'I-beam fly-through · Intra-muro · CatmullRom path · GSAP progress' },
  { id:'signals',   label:'02 · SEÑALES',   desc:'Glow particles · Bezier trails · Persistence-of-vision · Edge→Cloud' },
  { id:'coverage',  label:'03 · COBERTURA', desc:'Mesh reveal · Traveling packets · 62%→100% animated counter' },
  { id:'ruview',    label:'04 · RUVIEW',    desc:'WiFi sensing · Detected figure · Vital signs · Live metrics panel' },
] as const;

type S1TabId = typeof S1_TABS[number]['id'];

export default function Session1() {
  const [active, setActive] = useState<S1TabId>('obra');

  // Each tab has its own progress ref and auto-animation
  const progressObra      = useAutoProgress(12);
  const progressSignals   = useAutoProgress(10);
  const progressCoverage  = useAutoProgress(10);
  const progressRuview    = useAutoProgress(11);

  const progressMap: Record<S1TabId, React.MutableRefObject<number>> = {
    obra:     progressObra,
    signals:  progressSignals,
    coverage: progressCoverage,
    ruview:   progressRuview,
  };

  return (
    <div style={{
      flex:1, display:'flex', flexDirection:'column',
      background: C.void, color: C.cream,
      fontFamily:"'JetBrains Mono',monospace",
    }}>
      {/* Header */}
      <div style={{ borderBottom:`2px solid ${C.blue}`, padding:'0.85rem 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'0.5rem' }}>
        <div>
          <div style={{ fontFamily:"'Inter Tight',sans-serif", fontWeight:900, fontStyle:'italic', fontSize:'1.2rem', letterSpacing:'-0.02em' }}>
            FIN<span style={{ color:C.orange }}>//</span>OBRA
          </div>
          <div style={{ fontSize:'0.56rem', letterSpacing:'0.2em', color:C.muted, marginTop:'0.1rem' }}>
            SESIÓN 1 · ANIMACIONES INMERSIVAS
          </div>
        </div>
        <div style={{ display:'flex', gap:'1rem', fontSize:'0.56rem', color:C.muted, letterSpacing:'0.1em' }}>
          <span style={{ color:'rgba(0,255,102,0.6)' }}>● GSAP</span>
          <span style={{ color:'rgba(42,100,180,0.7)' }}>● R3F</span>
          <span style={{ color:'rgba(255,107,0,0.7)' }}>● CANVAS 2D</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:`2px solid ${C.blue}`, overflowX:'auto' }}>
        {S1_TABS.map(tab => {
          const on = active===tab.id;
          return (
            <button key={tab.id} onClick={()=>setActive(tab.id)} style={{
              flex:'1 1 auto',
              background: on?'#001428':'transparent',
              border:'none',
              borderRight:`1px solid ${C.blue}`,
              borderBottom: on?`3px solid ${C.orange}`:'3px solid transparent',
              color: on?C.cream:C.muted,
              fontFamily:"'JetBrains Mono',monospace",
              fontSize:'0.63rem', fontWeight:700, letterSpacing:'0.1em',
              padding:'0.72rem 1rem',
              cursor:'pointer', whiteSpace:'nowrap', textAlign:'left',
              transition:'color 0.12s, border-color 0.12s',
            }}>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Desc bar */}
      <div style={{ padding:'0.5rem 1.5rem', fontSize:'0.6rem', color:C.muted, letterSpacing:'0.06em', borderBottom:`1px solid ${C.blue}`, background:'#010A15' }}>
        {S1_TABS.find(t=>t.id===active)?.desc}
        <span style={{ float:'right', color:'rgba(255,107,0,0.5)' }}>AUTO-DEMO — SCROLL TRIGGER</span>
      </div>

      {/* Viewport */}
      <div style={{ flex:1, position:'relative', minHeight:440 }}>
        {active==='obra' && (
          <div style={{ position:'absolute', inset:0 }}>
            <ObraScene progress={progressObra} />
            <div style={{ position:'absolute', bottom:'1.5rem', left:'1.5rem', pointerEvents:'none', display:'flex', flexDirection:'column', gap:'0.3rem' }}>
              {[['PISOS','4 · INTRA-MURO'],['CÁMARA','CATMULL-ROM PATH'],['WORKERS','11 FIGURAS'],['DATOS','180 PARTÍCULAS']].map(([k,v])=>(
                <div key={k} style={{ display:'flex', gap:'0.5rem', fontSize:'0.56rem' }}>
                  <span style={{ color:C.muted, letterSpacing:'0.12em' }}>{k}</span>
                  <span style={{ color:C.orange, fontWeight:700 }}>{v}</span>
                </div>
              ))}
            </div>
            <ProgressBar progress={progressObra} />
          </div>
        )}
        {active==='signals' && (
          <div style={{ position:'absolute', inset:0, background:'#010A14' }}>
            <SignalsCanvas progress={progressSignals} />
            <ProgressBar progress={progressSignals} />
          </div>
        )}
        {active==='coverage' && (
          <div style={{ position:'absolute', inset:0 }}>
            <CoberturaCanvas progress={progressCoverage} />
            <ProgressBar progress={progressCoverage} />
          </div>
        )}
        {active==='ruview' && (
          <div style={{ position:'absolute', inset:0 }}>
            <RuViewScene />
            <MetricsOverlay progress={progressRuview} />
            <div style={{ position:'absolute', bottom:'1.5rem', left:'1.5rem', pointerEvents:'none', display:'flex', flexDirection:'column', gap:'0.3rem' }}>
              {[['TECNOLOGÍA','RF / WiFi SENSING'],['PRIVACIDAD','NO CAMERA'],['DETECCIÓN','MICRO-DOPPLER'],['MÉTRICAS','VITALES EN TIEMPO REAL']].map(([k,v])=>(
                <div key={k} style={{ display:'flex', gap:'0.5rem', fontSize:'0.56rem' }}>
                  <span style={{ color:C.muted, letterSpacing:'0.12em' }}>{k}</span>
                  <span style={{ color:C.green, fontWeight:700 }}>{v}</span>
                </div>
              ))}
            </div>
            <ProgressBar progress={progressRuview} />
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ borderTop:`2px solid ${C.blue}`, padding:'0.5rem 1.5rem', display:'flex', gap:'1.5rem', flexWrap:'wrap', fontSize:'0.54rem', color:C.muted, letterSpacing:'0.08em', alignItems:'center' }}>
        {S1_TABS.map(t=>(
          <button key={t.id} onClick={()=>setActive(t.id)} style={{
            background:'none', border:'none', cursor:'pointer', padding:0,
            color:active===t.id?C.orange:C.muted,
            fontFamily:"'JetBrains Mono',monospace", fontSize:'0.54rem',
            letterSpacing:'0.08em', fontWeight:active===t.id?700:400,
          }}>{t.label}</button>
        ))}
        <span style={{ marginLeft:'auto' }}>
          <a href="/finobra/landing.html" style={{ color:C.orange, textDecoration:'none' }}>→ LANDING</a>
        </span>
      </div>
    </div>
  );
}
