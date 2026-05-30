import Icon from '../components/icons/Icon';
import Avatar from '../components/ui/Avatar';

const NAV = [
  { id: 'dashboard',  label: 'Tableau de bord', icon: 'dashboard' },
  { id: 'events',     label: 'Événements',       icon: 'calendar' },
  { id: 'orders',     label: 'Commandes',        icon: 'cart' },
  { id: 'users',      label: 'Utilisateurs',     icon: 'users' },
  { id: 'reports',    label: 'Rapports',         icon: 'chart' },
  { id: 'promos',     label: 'Codes promo',      icon: 'tag' },
];

export default function Sidebar({ view, navigate, counts }) {
  return (
    <aside style={{
      width: 'var(--sidebar-w)', flexShrink: 0, background: 'var(--sidebar)', color: 'var(--sidebar-ink)',
      display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh',
    }}>
      {/* Brand */}
      <div style={{ padding: '22px 22px 18px', display: 'flex', alignItems: 'center', gap: 11 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, display: 'grid', placeItems: 'center',
          background: 'var(--accent)', color: '#fff', flexShrink: 0 }}>
          <Icon name="ticket" size={19} stroke={2.2} />
        </div>
        <div style={{ lineHeight: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px' }}>PASSINI</div>
          <div style={{ fontSize: 11, color: 'var(--sidebar-muted)', marginTop: 3, letterSpacing: '.04em' }}>Back-Office</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: 3, flex: 1, overflowY: 'auto' }}>
        <div className="micro" style={{ color: 'var(--sidebar-muted)', padding: '8px 10px 6px', letterSpacing: '.08em' }}>GESTION</div>
        {NAV.map((n) => {
          const on = view.name === n.id || (n.id === 'events' && view.name === 'eventDetail');
          return (
            <button key={n.id} onClick={() => navigate(n.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 'var(--r-sm)',
                border: 'none', background: on ? 'var(--sidebar-soft)' : 'transparent', color: on ? '#fff' : 'var(--sidebar-muted)',
                fontSize: 14, fontWeight: on ? 600 : 500, textAlign: 'left', transition: 'all .14s', position: 'relative', width: '100%' }}
              onMouseEnter={(e) => { if (!on) e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={(e) => { if (!on) e.currentTarget.style.color = 'var(--sidebar-muted)'; }}>
              {on && <span style={{ position: 'absolute', left: -14, top: 8, bottom: 8, width: 3, background: 'var(--accent)', borderRadius: '0 3px 3px 0' }} />}
              <Icon name={n.icon} size={19} stroke={on ? 2.1 : 1.9} />
              <span style={{ flex: 1 }}>{n.label}</span>
              {counts && counts[n.id] != null && (
                <span style={{ fontSize: 11, fontWeight: 700, minWidth: 20, height: 20, padding: '0 6px', borderRadius: 99,
                  display: 'grid', placeItems: 'center', background: on ? 'var(--accent)' : 'var(--sidebar-line)', color: '#fff' }}>
                  {counts[n.id]}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live entry status */}
      <div style={{ margin: '0 14px 12px', padding: '12px 14px', borderRadius: 'var(--r-md)', background: 'var(--sidebar-soft)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: 'var(--success)', animation: 'pulseDot 1.6s infinite' }} />
          <span style={{ fontSize: 11.5, fontWeight: 600, color: '#fff' }}>Contrôle d'accès en direct</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--sidebar-muted)', lineHeight: 1.5 }}>
          1 match en cours · <span style={{ color: '#fff', fontWeight: 600 }}>21 360</span> entrées validées
        </div>
      </div>

      {/* Account */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--sidebar-line)', display: 'flex', alignItems: 'center', gap: 11 }}>
        <Avatar first="Khaled" last="Mansour" size={36} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Khaled Mansour</div>
          <div style={{ fontSize: 11.5, color: 'var(--sidebar-muted)' }}>Administrateur</div>
        </div>
        <button title="Déconnexion"
          style={{ background: 'none', border: 'none', color: 'var(--sidebar-muted)', display: 'grid', placeItems: 'center', padding: 6, borderRadius: 8 }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--sidebar-muted)'; }}>
          <Icon name="logout" size={18} />
        </button>
      </div>
    </aside>
  );
}
