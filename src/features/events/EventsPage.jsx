import { useState, useEffect } from 'react';
import { Card, PageHeader, SearchInput, Select, Tabs, StatusPill, CategoryChip, EventPoster, EmptyState, ProgressBar, IconButton } from '../../components/ui';
import { Button } from '../../components/ui';
import Icon from '../../components/icons/Icon';
import { compactTnd, formatDate } from '../../lib/format';
import EventEditor from './EventEditor';
import DATA from '../../data/seed';

export default function EventsPage({ navigate, toast, openCreate, onConsumeCreate }) {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [editing, setEditing] = useState(null);
  const [events, setEvents] = useState(DATA.events);

  useEffect(() => {
    if (openCreate) { setEditing({}); onConsumeCreate && onConsumeCreate(); }
  }, [openCreate]);

  const tabs = [
    { id: 'all',       label: 'Tous',      count: events.length },
    { id: 'PUBLISHED', label: 'Publiés',   count: events.filter((e) => e.status === 'PUBLISHED').length },
    { id: 'DRAFT',     label: 'Brouillons',count: events.filter((e) => e.status === 'DRAFT').length },
    { id: 'COMPLETED', label: 'Terminés',  count: events.filter((e) => e.status === 'COMPLETED').length },
    { id: 'CANCELLED', label: 'Annulés',   count: events.filter((e) => e.status === 'CANCELLED').length },
  ];

  const filtered = events.filter((e) => {
    if (tab !== 'all' && e.status !== tab) return false;
    if (cat !== 'all' && e.category !== cat) return false;
    if (q && !`${e.title} ${e.venueName} ${e.city}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function saveEvent(ev) {
    if (ev.id) {
      setEvents((list) => list.map((e) => (e.id === ev.id ? { ...e, ...ev } : e)));
      toast('Événement mis à jour');
    } else {
      const fresh = {
        ...ev, id: 'evt_' + Date.now(), status: 'DRAFT', soldSeats: 0, revenueTnd: 0, sellThrough: 0,
        emoji: ev.category === 'SPORT' ? '⚽' : '🎭', hue: ev.category === 'SPORT' ? 14 : 280,
        totalSeats: (ev.ticketTypes || []).reduce((s, t) => s + Number(t.totalSeats || 0), 0),
      };
      setEvents((list) => [fresh, ...list]);
      toast('Événement créé en brouillon');
    }
    setEditing(null);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <PageHeader title="Événements"
        subtitle="Créez, publiez et gérez les soirées et matchs de la billetterie."
        actions={<Button variant="primary" icon="plus" onClick={() => setEditing({})}>Nouvel événement</Button>} />

      <Card pad={0}>
        <div style={{ padding: '4px 20px 0' }}>
          <Tabs tabs={tabs} active={tab} onChange={setTab} />
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '16px 20px', flexWrap: 'wrap' }}>
          <SearchInput value={q} onChange={setQ} placeholder="Rechercher un événement…" width={300} />
          <div style={{ width: 170 }}>
            <Select value={cat} onChange={setCat}>
              <option value="all">Toutes catégories</option>
              <option value="SPORT">Sport</option>
              <option value="CULTURE">Culture</option>
            </Select>
          </div>
          <div style={{ flex: 1 }} />
          <span className="caption">{filtered.length} événement{filtered.length > 1 ? 's' : ''}</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 880 }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--hairline-soft)', borderBottom: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
                {['Événement','Catégorie','Date','Ventes','Recettes','Statut',''].map((h, i) => (
                  <th key={i} style={{ textAlign: i >= 3 && i <= 4 ? 'right' : 'left', padding: '11px 20px', fontSize: 11.5,
                    fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} onClick={() => navigate('eventDetail', { event: e })}
                  style={{ borderBottom: '1px solid var(--hairline-soft)', cursor: 'pointer', transition: 'background .14s' }}
                  onMouseEnter={(ev) => { ev.currentTarget.style.background = 'var(--surface-soft)'; }}
                  onMouseLeave={(ev) => { ev.currentTarget.style.background = 'transparent'; }}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                      <EventPoster event={e} size={46} />
                      <div style={{ minWidth: 0 }}>
                        <div className="title-sm" style={{ maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
                        <div className="caption" style={{ marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Icon name="mapPin" size={12} /> {e.venueName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px' }}><CategoryChip category={e.category} /></td>
                  <td style={{ padding: '14px 20px' }}>
                    <div className="body-sm" style={{ color: 'var(--ink)', fontWeight: 500 }}>{formatDate(e.startsAt, { day: 'numeric', month: 'short' })}</div>
                    <div className="caption" style={{ marginTop: 2 }}>{formatDate(e.startsAt, { hour: '2-digit', minute: '2-digit' })}</div>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div className="body-sm tnum" style={{ color: 'var(--ink)', fontWeight: 600 }}>
                      {e.soldSeats.toLocaleString('fr-FR')} <span style={{ color: 'var(--muted-soft)', fontWeight: 400 }}>/ {e.totalSeats.toLocaleString('fr-FR')}</span>
                    </div>
                    <div style={{ width: 90, marginLeft: 'auto', marginTop: 6 }}>
                      <ProgressBar value={e.sellThrough} color={e.category === 'SPORT' ? 'var(--accent)' : 'var(--ink)'} height={5} />
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}><span className="title-sm tnum">{compactTnd(e.revenueTnd)}</span></td>
                  <td style={{ padding: '14px 20px' }}><StatusPill status={e.status} dot={e.status === 'PUBLISHED'} /></td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }} onClick={(ev) => ev.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <IconButton name="edit" size={34} title="Modifier" onClick={() => setEditing(e)} />
                      <IconButton name="chevronRight" size={34} title="Détail" onClick={() => navigate('eventDetail', { event: e })} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <EmptyState icon="calendar" title="Aucun événement" body="Aucun événement ne correspond à ces filtres. Ajustez la recherche ou créez-en un nouveau." />
          )}
        </div>
      </Card>

      {editing && <EventEditor event={editing} onClose={() => setEditing(null)} onSave={saveEvent} toast={toast} />}
    </div>
  );
}
