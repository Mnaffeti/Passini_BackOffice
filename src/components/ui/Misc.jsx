import Icon from '../icons/Icon';

export function EmptyState({ icon, title, body }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '56px 24px', gap: 10 }}>
      <div style={{ width: 56, height: 56, borderRadius: 'var(--r-full)', display: 'grid', placeItems: 'center', background: 'var(--surface-strong)', color: 'var(--muted)' }}>
        <Icon name={icon} size={26} />
      </div>
      <h4 className="title-md">{title}</h4>
      <p className="body-sm" style={{ maxWidth: 320 }}>{body}</p>
    </div>
  );
}

export function ProgressBar({ value, max = 1, color = 'var(--ink)', height = 7, bg = 'var(--surface-strong)' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ width: '100%', height, background: bg, borderRadius: 99, overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 99, transition: 'width .6s cubic-bezier(.2,.8,.3,1)' }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
      <div>
        {eyebrow && <div className="eyebrow" style={{ marginBottom: 8 }}>{eyebrow}</div>}
        <h1 className="display-lg">{title}</h1>
        {subtitle && <p className="body-md" style={{ marginTop: 6, maxWidth: 560 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{actions}</div>}
    </div>
  );
}
