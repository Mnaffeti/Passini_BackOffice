import { useState } from 'react';
import Icon from '../icons/Icon';

export function Card({ children, pad = 24, style = {}, hover, onClick }) {
  const [h, setH] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hover && setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: 'var(--canvas)', borderRadius: 'var(--r-md)', padding: pad,
        border: '1px solid var(--hairline-soft)',
        boxShadow: h ? 'var(--shadow)' : 'none',
        transition: 'box-shadow .18s, transform .18s', cursor: onClick ? 'pointer' : 'default',
        transform: h ? 'translateY(-2px)' : 'none', ...style,
      }}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, delta, deltaDir, icon, spark, accent }) {
  const up = deltaDir === 'up';
  return (
    <Card pad={20} style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="eyebrow">{label}</span>
        <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', display: 'grid', placeItems: 'center',
          background: accent ? 'var(--accent-soft)' : 'var(--surface-strong)', color: accent ? 'var(--accent)' : 'var(--muted)' }}>
          <Icon name={icon} size={17} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div className="tnum" style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-0.5px', lineHeight: 1 }}>{value}</div>
          {sub && <div className="caption" style={{ marginTop: 6 }}>{sub}</div>}
        </div>
        {spark}
      </div>
      {delta != null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 600, color: up ? 'var(--success)' : 'var(--error)' }}>
          <Icon name={up ? 'arrowUp' : 'arrowDown'} size={14} /> {delta}
          <span style={{ color: 'var(--muted)', fontWeight: 400, marginLeft: 2 }}>vs. 7 j.</span>
        </div>
      )}
    </Card>
  );
}
