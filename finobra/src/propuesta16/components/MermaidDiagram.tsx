import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { C, F } from '../tokens';

interface MermaidDiagramProps {
  chart: string;
  id: string;
}

let initialized = false;

function init() {
  if (initialized) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'base',
    themeVariables: {
      background: C.void,
      primaryColor: C.mid,
      primaryTextColor: C.cream,
      primaryBorderColor: C.border2,
      secondaryColor: C.blue,
      tertiaryColor: C.blue,
      lineColor: C.muted,
      textColor: C.cream,
      fontFamily: F.mono,
      fontSize: '13px',
      clusterBkg: C.blue,
      clusterBorder: C.border,
      titleColor: C.orange,
      edgeLabelBackground: C.void,
      nodeBorder: C.border2,
    },
    flowchart: { curve: 'basis', htmlLabels: true, padding: 14, nodeSpacing: 40, rankSpacing: 55 },
  });
  initialized = true;
}

export default function MermaidDiagram({ chart, id }: MermaidDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    init();
    let active = true;
    mermaid
      .render(`mmd-${id}`, chart)
      .then(({ svg }) => {
        if (!active || !ref.current) return;
        ref.current.innerHTML = svg;
        const el = ref.current.querySelector('svg');
        if (el) {
          el.setAttribute('style', 'max-width:100%;height:auto;display:block;margin:0 auto;');
          el.removeAttribute('width');
        }
      })
      .catch((e) => {
        if (active) setError(String(e?.message ?? e));
      });
    return () => {
      active = false;
    };
  }, [chart, id]);

  if (error) {
    return (
      <pre style={{
        fontFamily: F.mono, fontSize: '0.7rem', color: C.red,
        background: C.mid, border: `1px solid ${C.border2}`,
        padding: '1rem', overflowX: 'auto', whiteSpace: 'pre-wrap',
      }}>
        {error}
      </pre>
    );
  }

  return (
    <div
      ref={ref}
      style={{
        overflowX: 'auto',
        background: C.void,
        border: `1px solid ${C.border}`,
        padding: '1.5rem 1rem',
      }}
    />
  );
}
