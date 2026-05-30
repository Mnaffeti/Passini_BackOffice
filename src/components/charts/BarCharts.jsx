import { useState } from 'react';

export function BarChartH({ items, color = 'var(--ink)', valueFmt }) {
  const max = Math.max(...items.map((i) => i.value)) || 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="title-sm">{it.label}</span>
            <span className="body-sm tnum" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              {valueFmt ? valueFmt(it.value) : it.value}
            </span>
          </div>
          <div style={{ height: 9, background: 'var(--surface-strong)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${(it.value / max) * 100}%`, height: '100%',
              background: it.color || color, borderRadius: 99,
              transformOrigin: 'left', animation: `growBar .8s cubic-bezier(.2,.8,.3,1) ${i * 0.06}s both` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BarsV({ data, labels, height = 150, color = 'var(--accent)' }) {
  const max = Math.max(...data) || 1;
  const [hover, setHover] = useState(null);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height, paddingTop: 18 }}>
      {data.map((v, i) => (
        <div key={i}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end', position: 'relative' }}
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          {hover === i && (
            <div style={{ position: 'absolute', top: -2, background: 'var(--ink)', color: '#fff', fontSize: 11, fontWeight: 600,
              padding: '3px 7px', borderRadius: 5, whiteSpace: 'nowrap', zIndex: 2 }}>{v}</div>
          )}
          <div style={{ width: '100%', maxWidth: 30, height: `${(v / max) * 100}%`,
            background: hover === i ? 'var(--accent)' : 'var(--surface-strong)',
            borderRadius: '5px 5px 0 0', transition: 'background .15s',
            transformOrigin: 'bottom', animation: `growBar .7s cubic-bezier(.2,.8,.3,1) ${i * 0.03}s both` }} />
          {labels && <span style={{ fontSize: 10, color: 'var(--muted-soft)' }}>{labels[i]}</span>}
        </div>
      ))}
    </div>
  );
}
