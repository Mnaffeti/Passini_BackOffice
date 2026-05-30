import { useEffect } from 'react';
import { IconButton, StatusPill, Avatar } from '../../components/ui';
import { Button } from '../../components/ui';
import Icon from '../../components/icons/Icon';
import { tnd, formatDateTime } from '../../lib/format';

export function Row({ k, v }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
      <span style={{ color: 'var(--muted)' }}>{k}</span>
      <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{v}</span>
    </div>
  );
}

export default function OrderDrawer({ order, onClose, onRefund }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const canRefund = order.status === 'PAID';
  const timeline = [
    { label: 'Commande créée',   time: formatDateTime(order.createdAt), done: true },
    { label: 'Paiement initié',  time: order.provider === 'clictopay' ? 'Clictopay' : 'Flouci', done: order.status !== 'PENDING' },
    { label: order.status === 'FAILED' ? 'Paiement échoué' : 'Paiement confirmé',
      time: order.status === 'PAID' || order.status === 'REFUNDED' ? formatDateTime(order.createdAt) : '—',
      done: order.status === 'PAID' || order.status === 'REFUNDED', failed: order.status === 'FAILED' },
    ...(order.status === 'REFUNDED'
      ? [{ label: 'Remboursé', time: order.refundedAt ? formatDateTime(order.refundedAt) : 'maintenant', done: true, refund: true }]
      : []),
  ];

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,.5)', display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn .15s ease' }}>
      <style>{`@keyframes slideInRight { from { transform: translateX(40px); opacity: .6; } to { transform: none; opacity: 1; } }`}</style>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: '92vw', height: '100%', background: 'var(--canvas)', display: 'flex', flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)', animation: 'slideInRight .25s cubic-bezier(.2,.8,.3,1)' }}>
        <div style={{ padding: '22px 24px', borderBottom: '1px solid var(--hairline-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="mono display-md">{order.id}</span>
              <StatusPill status={order.status} dot={order.status === 'PENDING'} />
            </div>
            <p className="caption" style={{ marginTop: 5 }}>{formatDateTime(order.createdAt)}</p>
          </div>
          <IconButton name="x" size={34} onClick={onClose} title="Fermer" />
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
            <Avatar first={order.user.split(' ')[0]} last={order.user.split(' ')[1]} size={46} />
            <div>
              <div className="title-md">{order.user}</div>
              <div className="caption">Client PASSINI</div>
            </div>
          </div>

          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Détail de la commande</div>
            <div style={{ border: '1px solid var(--hairline-soft)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
              <div style={{ padding: 16, borderBottom: '1px solid var(--hairline-soft)' }}>
                <div className="title-sm">{order.event}</div>
                <div className="caption" style={{ marginTop: 3 }}>{order.items}</div>
              </div>
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 9 }}>
                <Row k="Sous-total"    v={<span className="tnum">{tnd(order.totalTnd)}</span>} />
                <Row k="Frais de service" v={<span className="tnum">{tnd(order.feeTnd)}</span>} />
                <div style={{ height: 1, background: 'var(--hairline-soft)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="title-sm">Total</span>
                  <span className="display-md tnum">{tnd(order.totalTnd + order.feeTnd)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Paiement</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row k="Prestataire" v={<span style={{ textTransform: 'capitalize' }}>{order.provider}</span>} />
              <Row k="Référence"   v={<span className="mono">{order.providerRef}</span>} />
            </div>
          </div>

          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Historique</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {timeline.map((t, i) => (
                <div key={i} style={{ display: 'flex', gap: 13, paddingBottom: i < timeline.length - 1 ? 18 : 0, position: 'relative' }}>
                  {i < timeline.length - 1 && <span style={{ position: 'absolute', left: 9, top: 20, bottom: 0, width: 2, background: 'var(--hairline)' }} />}
                  <span style={{ width: 20, height: 20, borderRadius: 99, flexShrink: 0, display: 'grid', placeItems: 'center', zIndex: 1,
                    background: t.failed ? 'var(--error)' : t.refund ? 'var(--info)' : t.done ? 'var(--success)' : 'var(--surface-strong)',
                    color: t.done || t.failed ? '#fff' : 'var(--muted)' }}>
                    {t.done ? <Icon name={t.failed ? 'x' : 'check'} size={12} /> : <span style={{ width: 6, height: 6, borderRadius: 99, background: 'var(--muted-soft)' }} />}
                  </span>
                  <div>
                    <div className="title-sm" style={{ color: t.done || t.failed ? 'var(--ink)' : 'var(--muted)' }}>{t.label}</div>
                    <div className="caption" style={{ marginTop: 2 }}>{t.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {canRefund && (
          <div style={{ padding: 20, borderTop: '1px solid var(--hairline-soft)', display: 'flex', gap: 10 }}>
            <Button variant="danger" icon="refund" full onClick={onRefund}>Rembourser cette commande</Button>
          </div>
        )}
      </div>
    </div>
  );
}
