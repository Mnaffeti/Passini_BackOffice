import { useState, useEffect } from 'react';
import { Card, PageHeader, SearchInput, Select, Tabs, StatusPill, Avatar, EmptyState } from '../../components/ui';
import { Button } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import Icon from '../../components/icons/Icon';
import { tnd, formatDateTime } from '../../lib/format';
import OrderDrawer, { Row } from './OrderDrawer';
import DATA from '../../data/seed';

export default function OrdersPage({ toast, search }) {
  const [orders, setOrders] = useState(DATA.orders);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [provider, setProvider] = useState('all');
  const [selected, setSelected] = useState(null);
  const [refunding, setRefunding] = useState(null);

  useEffect(() => { if (search) setQ(search); }, [search]);

  const tabs = [
    { id: 'all',      label: 'Toutes',      count: orders.length },
    { id: 'PAID',     label: 'Payées',      count: orders.filter((o) => o.status === 'PAID').length },
    { id: 'PENDING',  label: 'En attente',  count: orders.filter((o) => o.status === 'PENDING').length },
    { id: 'FAILED',   label: 'Échouées',    count: orders.filter((o) => o.status === 'FAILED').length },
    { id: 'REFUNDED', label: 'Remboursées', count: orders.filter((o) => o.status === 'REFUNDED').length },
  ];

  const filtered = orders.filter((o) => {
    if (tab !== 'all' && o.status !== tab) return false;
    if (provider !== 'all' && o.provider !== provider) return false;
    if (q && !`${o.id} ${o.user} ${o.event}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const gross = filtered.filter((o) => o.status === 'PAID').reduce((s, o) => s + o.totalTnd + o.feeTnd, 0);

  function doRefund(order) {
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: 'REFUNDED', refundedAt: new Date().toISOString() } : o)));
    setRefunding(null);
    setSelected((s) => (s && s.id === order.id ? { ...s, status: 'REFUNDED' } : s));
    toast(`Remboursement de ${tnd(order.totalTnd)} initié via ${order.provider === 'clictopay' ? 'Clictopay' : 'Flouci'}`);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <PageHeader title="Commandes & paiements"
        subtitle="Suivez les transactions, gérez les remboursements et auditez les paiements Clictopay / Flouci."
        actions={<Button variant="secondary" icon="download" onClick={() => toast('Export des commandes (CSV)')}>Exporter</Button>} />

      <Card pad={0}>
        <div style={{ padding: '4px 20px 0' }}><Tabs tabs={tabs} active={tab} onChange={setTab} /></div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '16px 20px', flexWrap: 'wrap' }}>
          <SearchInput value={q} onChange={setQ} placeholder="N° commande, client, événement…" width={300} />
          <div style={{ width: 160 }}>
            <Select value={provider} onChange={setProvider}>
              <option value="all">Tous prestataires</option>
              <option value="clictopay">Clictopay</option>
              <option value="flouci">Flouci</option>
            </Select>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ textAlign: 'right' }}>
            <div className="caption">Total encaissé (filtré)</div>
            <div className="title-md tnum">{tnd(gross)}</div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 920 }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--hairline-soft)', borderBottom: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
                {['Commande','Client','Événement','Montant','Prestataire','Statut','Date',''].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 3 ? 'right' : 'left', padding: '11px 18px', fontSize: 11.5, fontWeight: 700,
                    letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} onClick={() => setSelected(o)}
                  style={{ borderBottom: '1px solid var(--hairline-soft)', cursor: 'pointer', transition: 'background .14s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-soft)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                  <td style={{ padding: '13px 18px' }}><span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{o.id}</span></td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <Avatar first={o.user.split(' ')[0]} last={o.user.split(' ')[1]} size={30} />
                      <span className="body-sm" style={{ color: 'var(--ink)', fontWeight: 500 }}>{o.user}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <span className="body-sm" style={{ maxWidth: 180, display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>{o.event}</span>
                    <div className="caption">{o.items}</div>
                  </td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }}><span className="title-sm tnum">{tnd(o.totalTnd)}</span></td>
                  <td style={{ padding: '13px 18px' }}><span className="body-sm" style={{ textTransform: 'capitalize', color: 'var(--body)' }}>{o.provider}</span></td>
                  <td style={{ padding: '13px 18px' }}><StatusPill status={o.status} dot={o.status === 'PENDING'} /></td>
                  <td style={{ padding: '13px 18px' }}><span className="caption">{formatDateTime(o.createdAt)}</span></td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }}><Icon name="chevronRight" size={16} style={{ color: 'var(--muted-soft)' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon="cart" title="Aucune commande" body="Aucune commande ne correspond à ces filtres." />}
        </div>
      </Card>

      {selected && <OrderDrawer order={selected} onClose={() => setSelected(null)} onRefund={() => setRefunding(selected)} />}

      <Modal open={!!refunding} onClose={() => setRefunding(null)} width={460}
        title="Confirmer le remboursement"
        subtitle={refunding ? `Commande ${refunding.id}` : ''}
        footer={<>
          <Button variant="ghost" onClick={() => setRefunding(null)}>Annuler</Button>
          <Button variant="primary" icon="refund" onClick={() => doRefund(refunding)}>
            Rembourser {refunding && tnd(refunding.totalTnd)}
          </Button>
        </>}>
        {refunding && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 12, padding: 14, borderRadius: 'var(--r-md)', background: 'var(--warning-soft)' }}>
              <span style={{ color: 'var(--warning)', flexShrink: 0 }}><Icon name="alert" size={20} /></span>
              <p className="body-sm" style={{ color: 'var(--ink)' }}>Le remboursement est définitif. Les billets associés seront annulés et les places remises en vente.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row k="Client"    v={refunding.user} />
              <Row k="Montant payé" v={<span className="tnum">{tnd(refunding.totalTnd)}</span>} />
              <Row k="Prestataire" v={<span style={{ textTransform: 'capitalize' }}>{refunding.provider}</span>} />
              <Row k="Référence"  v={<span className="mono">{refunding.providerRef}</span>} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
