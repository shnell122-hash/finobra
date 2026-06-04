import React from 'react';
import type { CheckItem } from '../types';
import { C, F } from '../tokens';

interface CheckListProps {
  items: CheckItem[];
}

export function CheckListItem({ text, dim }: CheckItem) {
  return (
    <li style={{
      display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      padding: '0.5rem 0',
      borderBottom: `1px solid ${C.border}`,
      fontFamily: F.mono, fontSize: '0.8rem',
      color: dim ? C.muted : '#8FA3BD',
    }}>
      <span style={{ color: dim ? C.muted : C.green, fontWeight: 700, flexShrink: 0, lineHeight: 1.7 }}>
        {dim ? '–' : '›'}
      </span>
      <span>{text}</span>
    </li>
  );
}

export default function CheckList({ items }: CheckListProps) {
  return (
    <ul style={{ listStyle: 'none' }}>
      {items.map((item, i) => <CheckListItem key={i} {...item} />)}
    </ul>
  );
}
