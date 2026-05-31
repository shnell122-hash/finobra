import React, { useEffect } from 'react';
import Nav from './Nav';
import Hero from './Hero';
import Marquee from './Marquee';
import Problem from './Problem';
import Solution from './Solution';
import HowItWorks from './HowItWorks';
import Benefits from './Benefits';
import CTA from './CTA';
import Footer from './Footer';

export default function App() {
  useEffect(() => {
    const bar = document.getElementById('pbar') as HTMLElement;
    if (!bar) return;
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div id="pbar" />
      <Nav />
      <Hero />
      <Marquee />
      <Problem />
      <Solution />
      <HowItWorks />
      <Benefits />
      <CTA />
      <Footer />
    </>
  );
}
