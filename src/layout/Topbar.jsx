import { useState, useEffect } from 'react';
import Icon from '../components/icons/Icon';
import { IconButton, SearchInput } from '../components/ui';
import { formatDate } from '../lib/format';
import DATA from '../data/seed';

function NotifPanel({ onClose }) {
  useEffect(() => {
    const h = () => onClose();
    const t = setTimeout(() => document.addEventListener('click', h), 0);
    return () => { clearTimeout(t); document.removeEventListener('click', h); };
  }, [onClose]);

  const items = (DATA.activity || []).slice(0, 5);
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', top: 48, right: 0, width: 340,
      background: 'var(--canvas)', borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--hairline-soft)',
      zIndex: 100, animation: 'scaleIn .16s ease', overflow: 'hidden' }}>
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--hairline-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="title-sm">Notifications</span>
        <span className="caption" style={{ color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }}>Tout marquer lu</span>
      </div>
      <div style={{ maxHeight: 320, overflowY: 'auto' }}>
        {items.map((a, i) => (
          <div key={i} style={{ display: 'flex', gap: 11, padding: '12px 16px', borderBottom: '1px solid var(--hairline-soft)' }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, marginTop: 6, flexShrink: 0, background: a.accent ? 'var(--accent)' : 'var(--border-strong)' }} />
            <div>
              <div className="body-sm" style={{ color: 'var(--ink)', lineHeight: 1.4 }}>{a.text}</div>
              <div className="caption" style={{ marginTop: 3 }}>{a.meta}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Topbar({ title, onSearch, search, notifCount = 3 }) {
  const [openNotif, setOpenNotif] = useState(false);
  return (
    <header style={{
      height: 'var(--topbar-h)', flexShrink: 0, background: 'rgba(255,255,255,.86)', backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--hairline-soft)', display: 'flex', alignItems: 'center', gap: 16,
      padding: '0 28px', position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="title-md" style={{ color: 'var(--ink)' }}>{title}</span>
        <span style={{ width: 4, height: 4, borderRadius: 99, background: 'var(--border-strong)' }} />
        <span className="body-sm" style={{ color: 'var(--muted)' }}>
          {formatDate(new Date('2026-05-29'), { weekday: 'long', day: 'numeric', month: 'long' })}
        </span>
      </div>
      <SearchInput value={search} onChange={onSearch} placeholder="Rechercher événement, commande, client…" width={300} />
      <div style={{ position: 'relative' }}>
        <IconButton name="bell" title="Notifications" onClick={() => setOpenNotif((o) => !o)} />
        {notifCount > 0 && (
          <span style={{ position: 'absolute', top: -2, right: -2, minWidth: 17, height: 17, padding: '0 4px',
            background: 'var(--accent)', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 99, display: 'grid', placeItems: 'center',
            border: '2px solid var(--canvas)' }}>{notifCount}</span>
        )}
        {openNotif && <NotifPanel onClose={() => setOpenNotif(false)} />}
      </div>
      <IconButton name="settings" title="Paramètres" />
    </header>
  );
}
