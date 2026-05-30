import { useState, useEffect } from 'react';
import { Card, StatCard, StatusPill, CategoryChip, EventPoster, Tabs, EmptyState, ProgressBar } from '../../components/ui';
import { Button, IconButton } from '../../components/ui';
import Icon from '../../components/icons/Icon';
import { Donut, BarChartH } from '../../components/charts';
import { compactTnd, tnd, formatDate, formatDateTime } from '../../lib/format';
import DATA from '../../data/seed';

function Meta({ label, value }) {
  return (
    <div>
      <div className="micro" style={{ marginBottom: 4 }}>{label}</div>
      <div className="body-sm" style={{ color: 'var(--ink)', fontWeight: 600 }}>{value}</div>
    </div>
  );
}

function OverviewTab({ event }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 28 }}>
      <div>
        <h4 className="title-md" style={{ marginBottom: 14 }}>Répartition des ventes</h4>
        <BarChartH valueFmt={(v) => v.toLocaleString('fr-FR')}
          items={event.ticketTypes.map((t) => ({ label: t.name, value: t.soldSeats, color: 'var(--ink)' }))} />
        <div style={{ marginTop: 28, padding: 18, borderRadius: 'var(--r-md)', background: 'var(--surface-soft)', display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <Meta label="Catégorie"      value={event.category === 'SPORT' ? 'Sport' : 'Culture'} />
          <Meta label="Sous-catégorie" value={event.subCategory || '—'} />
          <Meta label="Fin des ventes" value={formatDateTime(event.saleEndsAt)} />
        </div>
      </div>
      <div>
        <h4 className="title-md" style={{ marginBottom: 14 }}>Recettes par catégorie de billet</h4>
        <Donut size={150} thickness={20}
          centerLabel={compactTnd(event.revenueTnd)} centerSub="total"
          segments={event.ticketTypes.map((t, i) => {
            const palette = ['var(--accent)', 'var(--ink)', 'var(--info)', 'var(--warning)'];
            return { label: t.name, value: t.soldSeats * t.priceTnd, display: compactTnd(t.soldSeats * t.priceTnd), color: palette[i % palette.length] };
          })} />
      </div>
    </div>
  );
}

function AttendanceTab({ event, validated, isLive, toast }) {
  const pct = event.soldSeats ? validated / event.soldSeats : 0;
  const names = ['Mohamed Ben Ali', 'Sarra Bouazizi', 'Skander Hamdi', 'Nour Trabelsi', 'Rim Chaabane', 'Mariem Ayari'];
  const results = isLive
    ? [
        { r: 'VALID',        n: names[0], t: 'Tribune Couverte',   time: "à l'instant" },
        { r: 'VALID',        n: names[3], t: 'Tribune Officielle', time: 'il y a 8 s' },
        { r: 'ALREADY_USED', n: names[2], t: 'Tribune Populaire',  time: 'il y a 21 s' },
        { r: 'VALID',        n: names[1], t: 'Tribune Couverte',   time: 'il y a 34 s' },
        { r: 'VALID',        n: names[4], t: 'Tribune Populaire',  time: 'il y a 52 s' },
        { r: 'WRONG_EVENT',  n: names[5], t: '—',                  time: 'il y a 1 min' },
      ]
    : [];
  const resMap = {
    VALID:        { label: 'Valide',           c: 'var(--success)', bg: 'var(--success-soft)', icon: 'checkCircle' },
    ALREADY_USED: { label: 'Déjà utilisé',     c: 'var(--warning)', bg: 'var(--warning-soft)', icon: 'alert' },
    WRONG_EVENT:  { label: 'Mauvais événement',c: 'var(--error)',   bg: 'var(--error-soft)',   icon: 'xCircle' },
    INVALID:      { label: 'Invalide',          c: 'var(--error)',   bg: 'var(--error-soft)',   icon: 'xCircle' },
  };

  if (!isLive) {
    return <EmptyState icon="qr" title="Contrôle d'accès non démarré"
      body={event.status === 'PUBLISHED'
        ? "Le scan des billets s'activera automatiquement à l'ouverture des portes."
        : "Cet événement n'est pas en vente."} />;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 28 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--success)', animation: 'pulseDot 1.4s infinite' }} />
          <span className="title-sm" style={{ color: 'var(--success)' }}>En direct · portes ouvertes</span>
        </div>
        <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 20px' }}>
          <Donut size={210} thickness={26} centerLabel={`${Math.round(pct * 100)}%`} centerSub="présents"
            segments={[
              { label: 'Entrés',             value: validated,                    display: validated.toLocaleString('fr-FR'),                     color: 'var(--success)' },
              { label: 'Pas encore arrivés', value: event.soldSeats - validated,  display: (event.soldSeats - validated).toLocaleString('fr-FR'), color: 'var(--surface-strong)' },
            ]} />
        </div>
        <Button variant="secondary" icon="download" full onClick={() => toast("Export des entrées (CSV)")}>Exporter les entrées</Button>
      </div>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h4 className="title-md">Derniers scans</h4>
          <span className="caption">Rafraîchi en continu</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {results.map((s, i) => {
            const m = resMap[s.r];
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '12px 14px', borderRadius: 'var(--r-md)',
                border: '1px solid var(--hairline-soft)', background: i === 0 ? 'var(--surface-soft)' : 'var(--canvas)', animation: i === 0 ? 'fadeUp .3s ease' : 'none' }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--r-sm)', display: 'grid', placeItems: 'center', background: m.bg, color: m.c, flexShrink: 0 }}>
                  <Icon name={m.icon} size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title-sm">{s.n}</div>
                  <div className="caption" style={{ marginTop: 2 }}>{s.t}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: m.c }}>{m.label}</div>
                  <div className="caption" style={{ marginTop: 2 }}>{s.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TicketsTab({ event }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--hairline)', background: 'var(--surface-soft)' }}>
            {['Catégorie','Prix','Vendus','Capacité','Remplissage','Recettes'].map((h, i) => (
              <th key={i} style={{ textAlign: i === 0 ? 'left' : 'right', padding: '11px 16px', fontSize: 11.5, fontWeight: 700,
                letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {event.ticketTypes.map((t) => {
            const fill = t.totalSeats ? t.soldSeats / t.totalSeats : 0;
            return (
              <tr key={t.id} style={{ borderBottom: '1px solid var(--hairline-soft)' }}>
                <td style={{ padding: '14px 16px' }}><span className="title-sm">{t.name}</span></td>
                <td style={{ padding: '14px 16px', textAlign: 'right' }} className="body-sm tnum">{tnd(t.priceTnd)}</td>
                <td style={{ padding: '14px 16px', textAlign: 'right' }} className="body-sm tnum">{t.soldSeats.toLocaleString('fr-FR')}</td>
                <td style={{ padding: '14px 16px', textAlign: 'right' }} className="body-sm tnum">{t.totalSeats.toLocaleString('fr-FR')}</td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
                    <div style={{ width: 90 }}><ProgressBar value={fill} color={fill > 0.85 ? 'var(--accent)' : 'var(--ink)'} height={6} /></div>
                    <span className="caption tnum" style={{ width: 34, textAlign: 'right' }}>{Math.round(fill * 100)}%</span>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', textAlign: 'right' }} className="title-sm tnum">{compactTnd(t.soldSeats * t.priceTnd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function EventDetail({ event, navigate, toast }) {
  const [tab, setTab] = useState('overview');
  const [status, setStatus] = useState(event.status);
  const isLive = event.status === 'PUBLISHED' && new Date(event.startsAt) <= DATA.now && new Date(event.endsAt) >= DATA.now;
  const startCount = event.id === 'evt_esp_eto' ? 21360 : 0;
  const [validated, setValidated] = useState(startCount);

  useEffect(() => {
    if (!isLive) return;
    const t = setInterval(() => setValidated((v) => Math.min(event.soldSeats, v + Math.floor(Math.random() * 9) + 1)), 2200);
    return () => clearInterval(t);
  }, [isLive, event.soldSeats]);

  const tabs = [
    { id: 'overview',   label: 'Aperçu' },
    { id: 'attendance', label: "Contrôle d'accès" },
    { id: 'tickets',    label: 'Billets' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5 }}>
        <button onClick={() => navigate('events')} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontWeight: 500 }}>Événements</button>
        <Icon name="chevronRight" size={14} style={{ color: 'var(--muted-soft)' }} />
        <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{event.title}</span>
      </div>

      <Card pad={0} style={{ overflow: 'hidden' }}>
        <div style={{ height: 92, background: `linear-gradient(120deg, hsl(${event.hue} 70% 56%), hsl(${(event.hue + 30) % 360} 66% 42%))`, position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.18, fontSize: 120, display: 'flex', alignItems: 'center', paddingLeft: 24 }}>{event.emoji}</div>
        </div>
        <div style={{ padding: '0 28px 22px', display: 'flex', gap: 20, alignItems: 'flex-end', marginTop: -34, flexWrap: 'wrap' }}>
          <EventPoster event={event} size={84} radius="var(--r-lg)" />
          <div style={{ flex: 1, minWidth: 240, paddingBottom: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <CategoryChip category={event.category} />
              <StatusPill status={status} dot={status === 'PUBLISHED'} />
            </div>
            <h1 className="display-lg">{event.title}</h1>
            <div style={{ display: 'flex', gap: 18, marginTop: 8, flexWrap: 'wrap' }}>
              <span className="body-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="mapPin" size={15} /> {event.venueName}, {event.city}</span>
              <span className="body-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="clock" size={15} /> {formatDateTime(event.startsAt)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, paddingBottom: 2 }}>
            {status === 'DRAFT'     && <Button variant="primary"   icon="checkCircle" onClick={() => { setStatus('PUBLISHED'); toast('Événement publié'); }}>Publier</Button>}
            {status === 'PUBLISHED' && <Button variant="secondary" icon="edit"        onClick={() => toast("Édition de l'événement")}>Modifier</Button>}
            {status === 'PUBLISHED' && <Button variant="danger"    icon="x"           onClick={() => { setStatus('CANCELLED'); toast('Événement annulé', 'warn'); }}>Annuler</Button>}
            <IconButton name="external" title="Voir la page publique" onClick={() => toast('Ouverture de passini.tn')} />
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Billets vendus"     value={event.soldSeats.toLocaleString('fr-FR')}  sub={`sur ${event.totalSeats.toLocaleString('fr-FR')} places`} icon="ticket" />
        <StatCard label="Recettes"           value={compactTnd(event.revenueTnd)}              sub={`${Math.round(event.sellThrough * 100)}% de remplissage`} icon="money" accent />
        <StatCard label="Entrées validées"   value={validated.toLocaleString('fr-FR')}         sub={isLive ? 'en direct' : 'contrôle non démarré'} icon="qr" />
        <StatCard label="Places restantes"   value={(event.totalSeats - event.soldSeats).toLocaleString('fr-FR')} sub="disponibles à la vente" icon="users" />
      </div>

      <Card pad={0}>
        <div style={{ padding: '4px 24px 0' }}><Tabs tabs={tabs} active={tab} onChange={setTab} /></div>
        <div style={{ padding: 24 }}>
          {tab === 'overview'    && <OverviewTab event={event} />}
          {tab === 'attendance'  && <AttendanceTab event={event} validated={validated} isLive={isLive} toast={toast} />}
          {tab === 'tickets'     && <TicketsTab event={event} />}
        </div>
      </Card>
    </div>
  );
}
