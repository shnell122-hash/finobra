import React, { useState } from 'react';
import type { PhaseData } from '../types';
import { C, F, st } from '../tokens';
import Tag from './Tag';
import CheckList from './CheckList';
import ApprovalGate from './ApprovalGate';
import CRRequirements from './CRRequirements';

interface PhaseCardProps {
  phase: PhaseData;
}

export default function PhaseCard({ phase }: PhaseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const borderColor = phase.free ? C.muted : phase.tagColor === 'gold' ? C.gold : C.orange;

  return (
    <div style={{
      background: C.mid,
      border: `1px solid ${C.border}`,
      borderLeft: `3px solid ${borderColor}`,
      marginBottom: '1px',
    }}>
      {/* Header */}
      <div style={{ padding: '1.5rem', paddingBottom: expanded ? '0.75rem' : '1.5rem' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem',
          marginBottom: '0.75rem',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ ...st.muted, marginBottom: '0.3rem' }}>{phase.num}</div>
            <div style={{
              fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
              fontSize: '1.5rem', letterSpacing: '-0.02em',
              color: phase.free ? C.muted : C.cream, lineHeight: 1,
            }}>
              {phase.title}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, marginTop: '0.25rem' }}>
              {phase.subtitle}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
            <Tag color={phase.tagColor}>{phase.tag}</Tag>
            {phase.free && (
              <span style={{
                fontFamily: F.mono, fontSize: '0.58rem', letterSpacing: '0.15em',
                color: C.green, border: `1px solid ${C.green}`,
                padding: '0.15rem 0.5rem', textTransform: 'uppercase',
              }}>
                Sin costo para CR
              </span>
            )}
            {phase.flexible && (
              <span style={{
                fontFamily: F.mono, fontSize: '0.55rem', letterSpacing: '0.1em',
                color: C.muted, border: `1px solid ${C.border}`,
                padding: '0.1rem 0.4rem', textTransform: 'uppercase',
              }}>
                Plazo flexible
              </span>
            )}
          </div>
        </div>

        {/* Equipment & sessions row */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
          {phase.equipment && (
            <div style={{
              fontFamily: F.mono, fontSize: '0.65rem', color: C.muted,
              display: 'flex', gap: '0.4rem', alignItems: 'center',
            }}>
              <span style={{ color: C.border2 }}>◆</span>
              {phase.equipment}
              {phase.equipmentOwner && (
                <span style={{
                  color: phase.equipmentOwner === 'CR' ? C.gold
                    : phase.equipmentOwner === 'Ethos' ? C.orange : C.muted,
                  fontWeight: 700,
                }}>
                  ({phase.equipmentOwner === 'TBD' ? 'a definir' : `adquiere ${phase.equipmentOwner}`})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Honorarios range */}
        {phase.honorariosRange && (
          <div style={{
            display: 'inline-flex', gap: '0.6rem', alignItems: 'center',
            padding: '0.35rem 0.75rem',
            background: C.blue, border: `1px solid ${C.border2}`,
            marginBottom: '0.5rem',
          }}>
            <span style={{ fontFamily: F.mono, fontSize: '0.58rem', letterSpacing: '0.15em', color: C.muted, textTransform: 'uppercase' }}>
              Honorarios
            </span>
            <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.78rem', color: C.orange }}>
              {phase.honorariosRange}
            </span>
          </div>
        )}

        {/* Toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'none', border: `1px solid ${C.border}`,
            padding: '0.3rem 0.75rem', cursor: 'pointer',
            fontFamily: F.mono, fontSize: '0.6rem',
            letterSpacing: '0.15em', color: C.muted,
            textTransform: 'uppercase', marginTop: '0.25rem',
          }}
        >
          <span style={{ color: C.orange, fontSize: '0.7rem' }}>
            {expanded ? '▲' : '▼'}
          </span>
          {expanded ? 'Ocultar detalle' : 'Ver detalle, compromisos y criterios de avance'}
        </button>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: '0 1.5rem 1.5rem' }}>
          <div style={{
            fontFamily: F.mono, fontWeight: 700,
            fontSize: '0.58rem', letterSpacing: '0.2em',
            color: C.orange, textTransform: 'uppercase',
            marginBottom: '0.5rem', marginTop: '0.5rem',
          }}>
            Actividades de Ethos
          </div>
          <CheckList items={phase.items} />

          <CRRequirements items={phase.crRequirements} sessionsPerMonth={phase.sessionsPerMonth} />

          <ApprovalGate gates={phase.gates} />

          {phase.costNote && (
            <p style={{
              fontFamily: F.mono, fontSize: '0.7rem', color: C.muted,
              marginTop: '0.75rem', borderTop: `1px solid ${C.border}`,
              paddingTop: '0.65rem', lineHeight: 1.6,
            }}>
              <span style={{ color: C.border2 }}>Nota: </span>{phase.costNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
