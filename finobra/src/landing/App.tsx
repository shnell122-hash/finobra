import React, { useEffect } from 'react';
import Nav from './Nav';
import Hero from './Hero';
import PainPoints from './PainPoints';
import Revenue from './Revenue';
import GeoScope from './GeoScope';
import HowItWorks from './HowItWorks';
import CoverageSection from './CoverageSection';
import CTA from './CTA';
import Footer from './Footer';
import SignalOverlay from './SignalOverlay';

const MARQUEE_ITEMS = [
  'CONTROL BIOMÉTRICO', 'NÓMINA AUTOMÁTICA', 'REPSE', 'SIROC', 'IMSS',
  'EDGE-FIRST', 'SIN PAPEL', 'COMPLIANCE 100%', 'BANCARIZACIÓN',
  'TIEMPO REAL', 'OBRAS EN CAMPO', 'FINTECH',
];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="mq-wrap" style={{ padding: '0.65rem 0' }}>
      <div className="mq-inner">
        {items.map((item, i) => (
          <React.Fragment key={i}>
            <span style={{
              padding: '0 2rem',
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900, fontStyle: 'italic',
              fontSize: '0.92rem', letterSpacing: '-0.02em',
              color: '#1A1A1A', whiteSpace: 'nowrap',
            }}>{item}</span>
            <span style={{
              color: '#1A1A1A',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.7rem', opacity: 0.45,
              padding: '0 0.2rem',
            }}>//</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const bar = document.getElementById('pbar') as HTMLElement;
    if (!bar) return;
    const onScroll = () => {
      const h = document.documentElement;
      bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div id="pbar" />

      {/* PERSISTENT: floating signal particles on all sections below hero */}
      <SignalOverlay />

      <Nav />
      <Hero />
      <Marquee />
      <PainPoints />
      <Revenue />
      <GeoScope />
      <HowItWorks />
      <CoverageSection />
      <CTA />
      <Footer />
    </>
  );
}
