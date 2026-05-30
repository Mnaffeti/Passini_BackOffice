export default function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--hairline)' }}>
      {tabs.map((t) => {
        const on = active === t.id;
        return (
          <button key={t.id} onClick={() => onChange(t.id)}
            style={{ position: 'relative', background: 'none', border: 'none', padding: '12px 14px',
              fontSize: 14.5, fontWeight: on ? 600 : 500, color: on ? 'var(--ink)' : 'var(--muted)',
              transition: 'color .15s' }}>
            {t.label}
            {t.count != null && (
              <span style={{ marginLeft: 7, fontSize: 12, color: on ? 'var(--accent)' : 'var(--muted-soft)', fontWeight: 600 }}>
                {t.count}
              </span>
            )}
            {on && <span style={{ position: 'absolute', left: 8, right: 8, bottom: -1, height: 2.5, background: 'var(--ink)', borderRadius: 2 }} />}
          </button>
        );
      })}
    </div>
  );
}
