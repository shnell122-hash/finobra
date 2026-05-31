import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    num: '01',
    title: 'Registro biométrico en obra',
    body: 'El trabajador registra su huella y foto en el dispositivo edge. Sin internet. El sistema funciona con cache local y sincronización diferida.',
    spec: 'Latencia: <200ms · Capacidad: 10,000 registros offline',
  },
  {
    num: '02',
    title: 'Procesamiento en Edge Node',
    body: 'El servidor edge en obra procesa asistencias, valida identidades y genera los reportes REPSE/SIROC automáticamente. Raspberry Pi 4 con 16GB SSD.',
    spec: 'Sync: <2s con conexión · Cifrado: AES-256 en reposo',
  },
  {
    num: '03',
    title: 'Sync con Cloud FinObra',
    body: 'Cuando hay señal, el nodo sincroniza automáticamente con la plataforma central. Deduplicación inteligente. Historial inmutable con timestamp.',
    spec: 'Uptime: 99.9% · Respaldo: 3 regiones AWS',
  },
  {
    num: '04',
    title: 'Reportes e instituciones',
    body: 'Los datos llegan automáticamente a IMSS, STPS y sistemas de nómina. Alertas tempranas de inconsistencias. Dashboard en tiempo real para el residente.',
    spec: 'IMSS IDSE · SIROC API · SAT CFDI',
  },
];

export default function HowItWorks() {
  const arrowRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = arrowRef.current;
    if (!svg) return;

    const paths = svg.querySelectorAll<SVGPathElement>('.arch-path');
    const pkts  = svg.querySelectorAll<SVGCircleElement>('.arch-pkt');

    paths.forEach(p => {
      const len = p.getTotalLength?.() ?? 200;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.set(pkts, { opacity: 0 });

    ScrollTrigger.create({
      trigger: svg,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        const tl = gsap.timeline();
        tl.to(paths, { strokeDashoffset: 0, duration: 1.2, stagger: 0.3, ease: 'power2.inOut' });
        tl.call(() => {
          pkts.forEach((pkt, i) => {
            const path = paths[i % paths.length] as SVGPathElement;
            if (!path || !path.getTotalLength) return;
            const len = path.getTotalLength();
            const dur = 1.8 + i * 0.2;
            animatePkt(pkt, path, len, dur);
          });
        }, [], 0.5);
      },
    });

    function animatePkt(pkt: SVGCircleElement, path: SVGPathElement, len: number, dur: number) {
      gsap.fromTo(pkt,
        { opacity: 0 },
        {
          opacity: 1,
          duration: dur,
          ease: 'power1.inOut',
          onUpdate() {
            const p = this.progress();
            const pt = path.getPointAtLength(p * len);
            gsap.set(pkt, { attr: { cx: pt.x, cy: pt.y } });
            const fade = p < 0.1 ? p * 10 : p > 0.9 ? (1 - p) * 10 : 1;
            gsap.set(pkt, { opacity: fade * 0.9 });
          },
          onComplete: () => gsap.delayedCall(0.4 + Math.random() * 0.8, () =>
            animatePkt(pkt, path, len, dur)
          ),
        }
      );
    }

    return () => { ScrollTrigger.getAll().forEach(t => t.kill()); };
  }, []);

  return (
    <section id="como-funciona" className="section-pad" style={{ borderBottom: '2px solid var(--border)' }}>
      <div className="section-wrap">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: '3.5rem' }}
        >
          <div className="tag" style={{ marginBottom: '1rem' }}>// 03 · ARQUITECTURA</div>
          <h2 className="t-section">
            CÓMO FUNCIONA<br />
            <span style={{ color: 'var(--orange)' }}>EDGE-FIRST</span>
          </h2>
          <p style={{ marginTop: '1.25rem', color: 'var(--muted)', fontSize: '0.9rem', maxWidth: '520px', lineHeight: 1.65 }}>
            Diseñado para las condiciones reales de las obras: sin internet confiable, polvo, calor y presión de entrega.
          </p>
        </motion.div>

        {/* Architecture SVG */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ marginBottom: '3rem', border: '2px solid var(--border2)', background: 'var(--mid)', padding: '1.5rem' }}
        >
          <div className="tag" style={{ marginBottom: '1rem' }}>DIAGRAMA TÉCNICO // FLUJO DE DATOS</div>
          <svg
            ref={arrowRef}
            viewBox="0 0 720 140"
            width="100%"
            style={{ display: 'block' }}
            aria-hidden="true"
          >
            {/* Nodes */}
            {[
              { x: 60,  label: 'BIOMÉTRICO', sub: 'Dispositivo edge' },
              { x: 240, label: 'EDGE NODE',  sub: 'RPi4 · AES-256' },
              { x: 420, label: 'CLOUD',      sub: 'AWS · 3 regiones' },
              { x: 600, label: 'INST.',      sub: 'IMSS · STPS · SAT' },
            ].map((n, i) => (
              <g key={i}>
                <rect x={n.x - 50} y={30} width={100} height={48} fill="var(--blue)" stroke="#2A4A70" strokeWidth={2} />
                <text x={n.x} y={52} textAnchor="middle" fill="#FF6B00" fontSize="9" fontFamily="JetBrains Mono" fontWeight="700" letterSpacing="1">
                  {n.label}
                </text>
                <text x={n.x} y={66} textAnchor="middle" fill="#6B7C93" fontSize="7.5" fontFamily="JetBrains Mono">
                  {n.sub}
                </text>
              </g>
            ))}

            {/* Connection paths */}
            <path className="arch-path" d="M 110,54 L 190,54" stroke="#FF6B00" strokeWidth="2" fill="none" markerEnd="url(#arr)" />
            <path className="arch-path" d="M 290,54 L 370,54" stroke="#C9933A" strokeWidth="2" fill="none" markerEnd="url(#arr)" />
            <path className="arch-path" d="M 470,54 L 550,54" stroke="#00FF66" strokeWidth="2" fill="none" markerEnd="url(#arr)" />

            {/* Offline indicator */}
            <text x={150} y={88} textAnchor="middle" fill="#6B7C93" fontSize="7" fontFamily="JetBrains Mono">
              offline / online
            </text>
            <text x={330} y={88} textAnchor="middle" fill="#6B7C93" fontSize="7" fontFamily="JetBrains Mono">
              SPEI · sync
            </text>
            <text x={510} y={88} textAnchor="middle" fill="#6B7C93" fontSize="7" fontFamily="JetBrains Mono">
              API · webhook
            </text>

            {/* Packet dots */}
            <circle className="arch-pkt" cx={110} cy={54} r={4} fill="#FF6B00" />
            <circle className="arch-pkt" cx={290} cy={54} r={4} fill="#C9933A" />
            <circle className="arch-pkt" cx={470} cy={54} r={4} fill="#00FF66" />

            <defs>
              <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#2A4A70" />
              </marker>
            </defs>
          </svg>
        </motion.div>

        {/* Steps grid */}
        <div className="grid-2">
          {STEPS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
              className="card"
              style={{ display: 'flex', gap: '1.25rem' }}
            >
              <div className="step-num">{s.num}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: '1.1rem',
                  letterSpacing: '-0.02em',
                  color: 'var(--cream)',
                  marginBottom: '0.6rem',
                }}>{s.title}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '0.75rem' }}>
                  {s.body}
                </p>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.62rem',
                  color: 'var(--orange)',
                  letterSpacing: '0.08em',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '0.6rem',
                }}>
                  {s.spec}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
