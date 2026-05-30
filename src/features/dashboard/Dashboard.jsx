import Icon from '../../components/icons/Icon';
import { Card, StatCard, PageHeader, ProgressBar, EventPoster } from '../../components/ui';
import { Button } from '../../components/ui';
import { Sparkline, AreaChart, Donut } from '../../components/charts';
import { compactTnd, tnd, formatDate } from '../../lib/format';
import DATA from '../../data/seed';

export default function Dashboard({ navigate, toast }) {
  const dayLabels = ['16','17','18','19','20','21','22','23','24','25','26','27','28','29'];

  const totalRevenue  = DATA.events.reduce((s, e) => s + e.revenueTnd, 0);
  const totalTickets  = DATA.events.reduce((s, e) => s + e.soldSeats, 0);
  const liveEvents    = DATA.events.filter((e) => e.status === 'PUBLISHED').length;
  const pendingOrders = DATA.orders.filter((o) => o.status === 'PENDING').length;

  const sportRev   = DATA.events.filter((e) => e.category === 'SPORT').reduce((s, e) => s + e.revenueTnd, 0);
  const cultureRev = DATA.events.filter((e) => e.category === 'CULTURE').reduce((s, e) => s + e.revenueTnd, 0);

  const topEvents = [...DATA.events]
    .filter((e) => e.status !== 'CANCELLED')
    .sort((a, b) => b.revenueTnd - a.revenueTnd)
    .slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, animation: 'pageIn .3s ease' }}>
      <PageHeader
        eyebrow="Vue d'ensemble · Mai 2026"
        title="Bonjour, Khaled 👋"
        subtitle="Voici l'activité de la billetterie aujourd'hui. 1 match en cours, 2 soirées en vente cette semaine."
        actions={<>
          <Button variant="secondary" icon="download" onClick={() => toast('Export du rapport mensuel lancé')}>Exporter</Button>
          <Button variant="primary" icon="plus" onClick={() => navigate('events', { createNew: true })}>Nouvel événement</Button>
        </>}
      />

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard label="Recettes (mai)" value={compactTnd(totalRevenue)}
          sub={`${tnd(DATA.revenueByDay[DATA.revenueByDay.length - 1])} aujourd'hui`}
          icon="money" accent delta="18.4%" deltaDir="up"
          spark={<Sparkline data={DATA.revenueByDay} color="var(--accent)" fill width={84} />} />
        <StatCard label="Billets vendus" value={totalTickets.toLocaleString('fr-FR')}
          sub={`${DATA.ticketsByDay[DATA.ticketsByDay.length - 1]} aujourd'hui`}
          icon="ticket" delta="9.2%" deltaDir="up"
          spark={<Sparkline data={DATA.ticketsByDay} color="var(--info)" fill width={84} />} />
        <StatCard label="Événements actifs" value={liveEvents} sub="2 publiés cette semaine" icon="calendar" />
        <StatCard label="Commandes en attente" value={pendingOrders} sub="à confirmer sous 10 min" icon="clock" delta="2 expirées" deltaDir="down" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 16 }}>
        <Card pad={24}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
            <div>
              <h3 className="display-md">Recettes — 14 derniers jours</h3>
              <p className="caption" style={{ marginTop: 4 }}>Paiements confirmés via Clictopay & Flouci</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="tnum" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.4px' }}>
                {compactTnd(DATA.revenueByDay.reduce((a, b) => a + b, 0))}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 600, color: 'var(--success)', marginTop: 2 }}>
                <Icon name="trend" size={14} /> +18.4%
              </div>
            </div>
          </div>
          <AreaChart data={DATA.revenueByDay} labels={dayLabels} height={232} valueFmt={(v) => compactTnd(v)} />
        </Card>

        <Card pad={24}>
          <h3 className="display-md" style={{ marginBottom: 4 }}>Recettes par catégorie</h3>
          <p className="caption" style={{ marginBottom: 22 }}>Répartition Sport / Culture</p>
          <Donut size={156} thickness={22}
            centerLabel={compactTnd(sportRev + cultureRev)} centerSub="total"
            segments={[
              { label: 'Sport',   value: sportRev,   display: compactTnd(sportRev),   color: 'var(--accent)' },
              { label: 'Culture', value: cultureRev, display: compactTnd(cultureRev), color: 'var(--ink)' },
            ]} />
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        <Card pad={0}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px' }}>
            <h3 className="display-md">Meilleures ventes</h3>
            <button onClick={() => navigate('events')} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: 'var(--ink)', fontSize: 13.5, fontWeight: 600 }}>
              Tous les événements <Icon name="chevronRight" size={15} />
            </button>
          </div>
          <div>
            {topEvents.map((e) => (
              <div key={e.id} onClick={() => navigate('eventDetail', { event: e })}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 24px',
                  borderTop: '1px solid var(--hairline-soft)', cursor: 'pointer', transition: 'background .14s' }}
                onMouseEnter={(ev) => { ev.currentTarget.style.background = 'var(--surface-soft)'; }}
                onMouseLeave={(ev) => { ev.currentTarget.style.background = 'transparent'; }}>
                <EventPoster event={e} size={46} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
                  <div className="caption" style={{ marginTop: 3 }}>{e.city} · {formatDate(e.startsAt, { day: 'numeric', month: 'short' })}</div>
                </div>
                <div style={{ width: 110 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span className="micro" style={{ color: 'var(--muted)' }}>{Math.round(e.sellThrough * 100)}%</span>
                  </div>
                  <ProgressBar value={e.sellThrough} color={e.category === 'SPORT' ? 'var(--accent)' : 'var(--ink)'} height={6} />
                </div>
                <div className="tnum title-sm" style={{ width: 88, textAlign: 'right' }}>{compactTnd(e.revenueTnd)}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card pad={0}>
          <div style={{ padding: '20px 24px 16px' }}>
            <h3 className="display-md">Activité récente</h3>
          </div>
          <div style={{ padding: '0 24px 8px' }}>
            {DATA.activity.map((a, i) => {
              const iconMap = { order: 'cart', refund: 'refund', publish: 'checkCircle', user: 'users', promo: 'tag', scan: 'qr' };
              return (
                <div key={i} style={{ display: 'flex', gap: 13, padding: '11px 0', borderTop: i ? '1px solid var(--hairline-soft)' : 'none' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', flexShrink: 0, display: 'grid', placeItems: 'center',
                    background: a.accent ? 'var(--accent-soft)' : 'var(--surface-strong)', color: a.accent ? 'var(--accent)' : 'var(--muted)' }}>
                    <Icon name={iconMap[a.kind]} size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="body-sm" style={{ color: 'var(--ink)', lineHeight: 1.4 }}>{a.text}</div>
                    <div className="caption" style={{ marginTop: 2 }}>{a.meta}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
