import { useState } from 'react';
import { Card, StatCard, PageHeader, Select, EventPoster, ProgressBar } from '../../components/ui';
import { Button } from '../../components/ui';
import { AreaChart, BarChartH, Donut } from '../../components/charts';
import { compactTnd, tnd, formatTnd, formatDate } from '../../lib/format';
import DATA from '../../data/seed';

export default function ReportsPage({ toast }) {
  const [range, setRange] = useState('14d');
  const [metric, setMetric] = useState('revenue');
  const [exporting, setExporting] = useState(false);

  const dayLabels = ['16','17','18','19','20','21','22','23','24','25','26','27','28','29'];
  const data = metric === 'revenue' ? DATA.revenueByDay : DATA.ticketsByDay;
  const totalRev = DATA.revenueByDay.reduce((a, b) => a + b, 0);
  const totalTk  = DATA.ticketsByDay.reduce((a, b) => a + b, 0);
  const avgBasket = totalRev / totalTk;

  const cityItems = DATA.salesByCity.map((c) => ({ label: c.city, value: c.tnd }));
  const sportRev   = DATA.events.filter((e) => e.category === 'SPORT').reduce((s, e) => s + e.revenueTnd, 0);
  const cultureRev = DATA.events.filter((e) => e.category === 'CULTURE').reduce((s, e) => s + e.revenueTnd, 0);
  const clicto = DATA.orders.filter((o) => o.status === 'PAID' && o.provider === 'clictopay').reduce((s, o) => s + o.totalTnd, 0);
  const flouci = DATA.orders.filter((o) => o.status === 'PAID' && o.provider === 'flouci').reduce((s, o) => s + o.totalTnd, 0);
  const attEvents = DATA.events.filter((e) => e.status === 'PUBLISHED' || e.status === 'COMPLETED');

  function exportCsv() {
    setExporting(true);
    const rows = [['Événement','Catégorie','Ville','Date','Billets vendus','Capacité','Recettes (DT)']];
    DATA.events.forEach((e) => rows.push([e.title, e.category, e.city, formatDate(e.startsAt), e.soldSeats, e.totalSeats, formatTnd(e.revenueTnd)]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `passini-rapport-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => { URL.revokeObjectURL(url); setExporting(false); toast('Rapport CSV téléchargé'); }, 400);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <PageHeader title="Rapports"
        subtitle="Analyse des recettes, du panier moyen et de la fréquentation."
        actions={<>
          <div style={{ width: 150 }}>
            <Select value={range} onChange={setRange}>
              <option value="7d">7 derniers jours</option>
              <option value="14d">14 derniers jours</option>
              <option value="30d">30 derniers jours</option>
            </Select>
          </div>
          <Button variant="dark" icon="download" disabled={exporting} onClick={exportCsv}>
            {exporting ? 'Export…' : 'Exporter en CSV'}
          </Button>
        </>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Recettes totales"    value={compactTnd(totalRev)} sub="14 derniers jours" icon="money"  accent delta="18.4%" deltaDir="up" />
        <StatCard label="Billets vendus"      value={totalTk.toLocaleString('fr-FR')} sub="14 derniers jours" icon="ticket" delta="9.2%"  deltaDir="up" />
        <StatCard label="Panier moyen"        value={tnd(avgBasket, 3)}    sub="par billet"         icon="cart" />
        <StatCard label="Taux de remplissage" value="71%"                  sub="moyenne pondérée"   icon="chart" delta="4.1%" deltaDir="up" />
      </div>

      <Card pad={24}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 className="display-md">Évolution — {metric === 'revenue' ? 'recettes' : 'billets'}</h3>
            <p className="caption" style={{ marginTop: 4 }}>Données quotidiennes · {range === '7d' ? '7' : range === '30d' ? '30' : '14'} jours</p>
          </div>
          <div style={{ display: 'inline-flex', background: 'var(--surface-strong)', borderRadius: 'var(--r-full)', padding: 4, gap: 2 }}>
            {[{ id: 'revenue', label: 'Recettes' }, { id: 'tickets', label: 'Billets' }].map((m) => (
              <button key={m.id} onClick={() => setMetric(m.id)}
                style={{ padding: '8px 18px', borderRadius: 'var(--r-full)', border: 'none',
                  background: metric === m.id ? 'var(--canvas)' : 'transparent',
                  color: metric === m.id ? 'var(--ink)' : 'var(--muted)',
                  fontWeight: 600, fontSize: 13.5,
                  boxShadow: metric === m.id ? 'var(--shadow)' : 'none', transition: 'all .15s' }}>{m.label}</button>
            ))}
          </div>
        </div>
        <AreaChart data={data} labels={dayLabels} height={260}
          color={metric === 'revenue' ? 'var(--accent)' : 'var(--info)'}
          valueFmt={(v) => metric === 'revenue' ? compactTnd(v) : Math.round(v).toString()} />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
        <Card pad={24}>
          <h3 className="display-md" style={{ marginBottom: 4 }}>Recettes par ville</h3>
          <p className="caption" style={{ marginBottom: 22 }}>Cumul depuis le début de la saison</p>
          <BarChartH items={cityItems} valueFmt={(v) => compactTnd(v)} color="var(--ink)" />
        </Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card pad={24}>
            <h3 className="title-md" style={{ marginBottom: 18 }}>Sport vs Culture</h3>
            <Donut size={130} thickness={18} centerLabel={compactTnd(sportRev + cultureRev)} centerSub="total"
              segments={[
                { label: 'Sport',   value: sportRev,   display: compactTnd(sportRev),   color: 'var(--accent)' },
                { label: 'Culture', value: cultureRev, display: compactTnd(cultureRev), color: 'var(--ink)' },
              ]} />
          </Card>
          <Card pad={24}>
            <h3 className="title-md" style={{ marginBottom: 18 }}>Prestataires de paiement</h3>
            <Donut size={130} thickness={18} centerLabel={compactTnd(clicto + flouci)} centerSub="encaissé"
              segments={[
                { label: 'Clictopay', value: clicto, display: compactTnd(clicto), color: 'var(--info)' },
                { label: 'Flouci',    value: flouci, display: compactTnd(flouci), color: 'var(--warning)' },
              ]} />
          </Card>
        </div>
      </div>

      <Card pad={0}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px' }}>
          <div>
            <h3 className="display-md">Fréquentation par événement</h3>
            <p className="caption" style={{ marginTop: 4 }}>Billets vendus, capacité et taux de remplissage</p>
          </div>
          <Button size="sm" variant="secondary" icon="download" onClick={() => toast('Export fréquentation (CSV)')}>CSV</Button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--hairline-soft)', borderBottom: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
                {['Événement','Date','Vendus','Capacité','Remplissage','Recettes'].map((h, i) => (
                  <th key={i} style={{ textAlign: i >= 2 ? 'right' : 'left', padding: '11px 24px', fontSize: 11.5, fontWeight: 700,
                    letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attEvents.map((e) => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--hairline-soft)' }}>
                  <td style={{ padding: '13px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <EventPoster event={e} size={38} radius="var(--r-sm)" />
                      <span className="title-sm" style={{ maxWidth: 240, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 24px' }}><span className="caption">{formatDate(e.startsAt, { day: 'numeric', month: 'short' })}</span></td>
                  <td style={{ padding: '13px 24px', textAlign: 'right' }} className="body-sm tnum">{e.soldSeats.toLocaleString('fr-FR')}</td>
                  <td style={{ padding: '13px 24px', textAlign: 'right' }} className="body-sm tnum">{e.totalSeats.toLocaleString('fr-FR')}</td>
                  <td style={{ padding: '13px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
                      <div style={{ width: 80 }}><ProgressBar value={e.sellThrough} color={e.sellThrough > 0.85 ? 'var(--accent)' : 'var(--ink)'} height={6} /></div>
                      <span className="caption tnum" style={{ width: 34, textAlign: 'right' }}>{Math.round(e.sellThrough * 100)}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 24px', textAlign: 'right' }} className="title-sm tnum">{compactTnd(e.revenueTnd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
