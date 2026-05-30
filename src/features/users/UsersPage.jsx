import { useState, useEffect } from 'react';
import { Card, StatCard, PageHeader, SearchInput, Select, StatusPill, Avatar, EmptyState } from '../../components/ui';
import { Button, IconButton } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import Icon from '../../components/icons/Icon';
import { tnd, formatDate } from '../../lib/format';
import DATA from '../../data/seed';

function Row({ k, v }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
      <span style={{ color: 'var(--muted)' }}>{k}</span>
      <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{v}</span>
    </div>
  );
}

function ContactRow({ icon, value, badge, badgeOk }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <span style={{ color: 'var(--muted)' }}><Icon name={icon} size={17} /></span>
      <span className="body-sm" style={{ color: 'var(--ink)', flex: 1 }}>{value}</span>
      {badge && (
        <span style={{ fontSize: 11.5, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
          background: badgeOk ? 'var(--success-soft)' : 'var(--warning-soft)', color: badgeOk ? 'var(--success)' : 'var(--warning)' }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function UserDrawer({ user, onClose, onToggle }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,.5)', display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn .15s ease' }}>
      <style>{`@keyframes slideInRight { from { transform: translateX(40px); opacity: .6; } to { transform: none; opacity: 1; } }`}</style>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 420, maxWidth: '92vw', height: '100%', background: 'var(--canvas)', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-lg)', animation: 'slideInRight .25s cubic-bezier(.2,.8,.3,1)' }}>
        <div style={{ padding: '22px 24px', borderBottom: '1px solid var(--hairline-soft)', display: 'flex', justifyContent: 'space-between' }}>
          <span className="display-md">Profil utilisateur</span>
          <IconButton name="x" size={34} onClick={onClose} title="Fermer" />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Avatar first={user.firstName} last={user.lastName} size={64} />
            <div>
              <div className="display-md">{user.firstName} {user.lastName}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 7 }}>
                <StatusPill status={user.role} />
                <StatusPill status={user.isActive ? 'ACTIVE' : 'INACTIVE'} dot={user.isActive} />
              </div>
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Coordonnées</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <ContactRow icon="mail"  value={user.email} badge={user.emailVerified ? 'Vérifié' : 'Non vérifié'} badgeOk={user.emailVerified} />
              <ContactRow icon="phone" value={user.phone} />
            </div>
          </div>
          {user.role === 'CUSTOMER' && (
            <div>
              <div className="eyebrow" style={{ marginBottom: 12 }}>Activité</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ padding: 16, borderRadius: 'var(--r-md)', background: 'var(--surface-soft)' }}>
                  <div className="display-md tnum">{user.orders}</div>
                  <div className="caption" style={{ marginTop: 4 }}>Commandes</div>
                </div>
                <div style={{ padding: 16, borderRadius: 'var(--r-md)', background: 'var(--surface-soft)' }}>
                  <div className="display-md tnum">{tnd(user.spentTnd, 0)}</div>
                  <div className="caption" style={{ marginTop: 4 }}>Total dépensé</div>
                </div>
              </div>
            </div>
          )}
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Compte</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row k="Identifiant" v={<span className="mono">{user.id}</span>} />
              <Row k="Inscrit le"  v={formatDate(user.createdAt)} />
            </div>
          </div>
        </div>
        <div style={{ padding: 20, borderTop: '1px solid var(--hairline-soft)' }}>
          <Button variant={user.isActive ? 'danger' : 'primary'} full icon={user.isActive ? 'eyeOff' : 'checkCircle'} onClick={onToggle}>
            {user.isActive ? 'Désactiver le compte' : 'Réactiver le compte'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage({ toast }) {
  const [users, setUsers] = useState(DATA.users);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [statusF, setStatusF] = useState('all');
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const filtered = users.filter((u) => {
    if (role !== 'all' && u.role !== role) return false;
    if (statusF === 'active' && !u.isActive) return false;
    if (statusF === 'inactive' && u.isActive) return false;
    if (q && !`${u.firstName} ${u.lastName} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function toggleActive(user) {
    setUsers((list) => list.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u)));
    setSelected((s) => (s && s.id === user.id ? { ...s, isActive: !s.isActive } : s));
    setConfirm(null);
    toast(
      user.isActive ? `${user.firstName} ${user.lastName} désactivé` : `${user.firstName} ${user.lastName} réactivé`,
      user.isActive ? 'warn' : 'success'
    );
  }

  const stats = {
    total:     users.length,
    active:    users.filter((u) => u.isActive).length,
    customers: users.filter((u) => u.role === 'CUSTOMER').length,
    staff:     users.filter((u) => u.role !== 'CUSTOMER').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <PageHeader title="Utilisateurs"
        subtitle="Gérez les comptes clients, agents et administrateurs."
        actions={<Button variant="secondary" icon="download" onClick={() => toast('Export des utilisateurs (CSV)')}>Exporter</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Comptes"  value={stats.total}     sub="inscrits au total"             icon="users" />
        <StatCard label="Actifs"   value={stats.active}    sub={`${stats.total - stats.active} désactivés`} icon="checkCircle" accent />
        <StatCard label="Clients"  value={stats.customers} sub="acheteurs"                     icon="cart" />
        <StatCard label="Staff"    value={stats.staff}     sub="agents & admins"               icon="settings" />
      </div>

      <Card pad={0}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '18px 20px', flexWrap: 'wrap' }}>
          <SearchInput value={q} onChange={setQ} placeholder="Nom, e-mail, téléphone…" width={300} />
          <div style={{ width: 150 }}>
            <Select value={role} onChange={setRole}>
              <option value="all">Tous les rôles</option>
              <option value="CUSTOMER">Clients</option>
              <option value="AGENT">Agents</option>
              <option value="ADMIN">Administrateurs</option>
            </Select>
          </div>
          <div style={{ width: 150 }}>
            <Select value={statusF} onChange={setStatusF}>
              <option value="all">Tous statuts</option>
              <option value="active">Actifs</option>
              <option value="inactive">Désactivés</option>
            </Select>
          </div>
          <div style={{ flex: 1 }} />
          <span className="caption">{filtered.length} utilisateur{filtered.length > 1 ? 's' : ''}</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 880 }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--hairline-soft)', borderBottom: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
                {['Utilisateur','Rôle','Commandes','Dépensé','Inscrit le','Statut',''].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 2 || i === 3 ? 'right' : 'left', padding: '11px 18px', fontSize: 11.5, fontWeight: 700,
                    letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} onClick={() => setSelected(u)}
                  style={{ borderBottom: '1px solid var(--hairline-soft)', cursor: 'pointer', transition: 'background .14s', opacity: u.isActive ? 1 : 0.6 }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-soft)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar first={u.firstName} last={u.lastName} size={38} />
                      <div>
                        <div className="title-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {u.firstName} {u.lastName}
                          {!u.emailVerified && <span title="E-mail non vérifié" style={{ color: 'var(--warning)', display: 'inline-flex' }}><Icon name="alert" size={13} /></span>}
                        </div>
                        <div className="caption" style={{ marginTop: 2 }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}><StatusPill status={u.role} /></td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }} className="body-sm tnum">{u.role === 'CUSTOMER' ? u.orders : '—'}</td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }} className="title-sm tnum">{u.role === 'CUSTOMER' ? tnd(u.spentTnd, 0) : '—'}</td>
                  <td style={{ padding: '13px 18px' }}><span className="caption">{formatDate(u.createdAt)}</span></td>
                  <td style={{ padding: '13px 18px' }}><StatusPill status={u.isActive ? 'ACTIVE' : 'INACTIVE'} dot={u.isActive} /></td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant={u.isActive ? 'secondary' : 'primary'} onClick={() => setConfirm(u)}>
                      {u.isActive ? 'Désactiver' : 'Réactiver'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon="users" title="Aucun utilisateur" body="Aucun compte ne correspond à ces filtres." />}
        </div>
      </Card>

      {selected && <UserDrawer user={selected} onClose={() => setSelected(null)} onToggle={() => setConfirm(selected)} />}

      <Modal open={!!confirm} onClose={() => setConfirm(null)} width={440}
        title={confirm && confirm.isActive ? 'Désactiver le compte' : 'Réactiver le compte'}
        subtitle={confirm ? `${confirm.firstName} ${confirm.lastName}` : ''}
        footer={<>
          <Button variant="ghost" onClick={() => setConfirm(null)}>Annuler</Button>
          <Button variant={confirm && confirm.isActive ? 'danger' : 'primary'} onClick={() => toggleActive(confirm)}>
            {confirm && confirm.isActive ? 'Désactiver' : 'Réactiver'}
          </Button>
        </>}>
        {confirm && (
          <p className="body-md">
            {confirm.isActive
              ? 'Le compte ne pourra plus se connecter ni acheter de billets. Les commandes existantes restent valides.'
              : 'Le compte pourra de nouveau se connecter et acheter des billets.'}
          </p>
        )}
      </Modal>
    </div>
  );
}
