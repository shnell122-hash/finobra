import React from 'react';
import type { CostLineItem } from '../types';
import { C, F, st } from '../tokens';

interface PayerTableProps {
  items: CostLineItem[];
}

export default function PayerTable({ items }: PayerTableProps) {
  const crItems = items.filter(i => i.pagador === 'CR');
  const ethosItems = items.filter(i => i.pagador === 'Ethos');

  const th: React.CSSProperties = {
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.55rem', letterSpacing: '0.2em',
    textTransform: 'uppercase', padding: '0.6rem 1rem',
    textAlign: 'left', borderBottom: `1px solid ${C.border}`,
  };

  const renderCol = (list: CostLineItem[], label: string, accent: string) => (
    <div style={{ flex: 1, minWidth: '240px' }}>
      <div style={{
        background: accent === C.orange ? 'rgba(255,107,0,0.08)' : 'rgba(0,255,102,0.06)',
        borderBottom: `2px solid ${accent}`,
        padding: '0.75rem 1rem',
      }}>
        <div style={{ ...th, color: accent, borderBottom: 'none', padding: 0 }}>{label}</div>
      </div>
      {list.map((item, i) => (
        <div key={i} style={{
          padding: '0.85rem 1rem',
          borderBottom: `1px solid ${C.border}`,
          background: i % 2 === 0 ? C.void : C.mid,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.cream, lineHeight: 1.4, flex: 1 }}>
              {item.concepto}
            </div>
            <div style={{
              fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
              fontSize: '0.85rem', letterSpacing: '-0.02em',
              color: item.monto === 'Sin cargo' ? C.muted : accent,
              whiteSpace: 'nowrap',
            }}>
              {item.monto}
            </div>
          </div>
          {item.nota && (
            <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, marginTop: '0.3rem', lineHeight: 1.5 }}>
              {item.nota}
            </p>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div style={{ ...st.label, marginBottom: '0.75rem' }}>Desglose de inversión — Fase 0</div>
      <div style={{
        display: 'flex', gap: '1px', flexWrap: 'wrap',
        background: C.border, border: `1px solid ${C.border}`,
      }}>
        {renderCol(crItems, 'Construcciones Ramírez paga', C.orange)}
        {renderCol(ethosItems, 'Ethos absorbe / no cobra', C.green)}
      </div>
    </div>
  );
}
