import React from 'react';

const ITEMS = [
  'BIOMETRÍA OFFLINE',
  'REPSE AUTOMÁTICO',
  'SIROC DIGITAL',
  'NÓMINA ANTICIPADA',
  'IMSS COMPLIANCE',
  'EDGE COMPUTING',
  'OBRA DIGITAL',
  'ANTICIPO FINTECH',
  'CONTROL DE ACCESO',
  'SIN INTERNET',
];

export default function Marquee() {
  const doubled = [...ITEMS, ...ITEMS];

  return (
    <div className="mq-wrap" style={{ padding: '0.7rem 0' }}>
      <div className="mq-inner">
        {doubled.map((item, i) => (
          <React.Fragment key={i}>
            <span style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: '0.8rem',
              letterSpacing: '0.08em',
              color: 'var(--void)',
              paddingLeft: '2rem',
              paddingRight: '2rem',
              whiteSpace: 'nowrap',
            }}>
              {item}
            </span>
            <span style={{ color: 'rgba(2,12,27,0.4)', fontWeight: 900 }}>//</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
