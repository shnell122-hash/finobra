import React from 'react';
import { C } from '../tokens';

interface SectionWrapperProps {
  id?: string;
  children: React.ReactNode;
  accent?: boolean;
}

export default function SectionWrapper({ id, children, accent = false }: SectionWrapperProps) {
  return (
    <div style={{ borderBottom: `1px solid ${C.border}`, background: accent ? C.mid : 'transparent' }}>
      <section id={id} style={{ maxWidth: '960px', margin: '0 auto', padding: '4rem 2rem' }}>
        {children}
      </section>
    </div>
  );
}
