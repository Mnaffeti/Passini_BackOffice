import { useState } from 'react';
import { Card, StatCard, PageHeader, SearchInput, Select, StatusPill, EmptyState, ProgressBar, Field, TextInput } from '../../components/ui';
import { Button } from '../../components/ui';
import Modal from '../../components/ui/Modal';
import Icon from '../../components/icons/Icon';
import { formatDate } from '../../lib/format';
import DATA from '../../data/seed';

function PromoEditor({ onClose, onSave }) {
  const [form, setForm] = useState({
    code: '', discountPercent: '', maxUses: '', eventId: '', event: 'Toutes les soirées',
    validFrom: new Date().toISOString(), validUntil: new Date(Date.now() + 30 * 86400000).toISOString(),
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.code.length >= 3 && form.discountPercent && Number(form.discountPercent) <= 100;

  return (
    <Modal open onClose={onClose} width={520} title="Nouveau code promo"
      subtitle="Le code sera actif immédiatement après création."
      footer={<>
        <Button variant="ghost" onClick={onClose}>Annuler</Button>
        <Button variant="primary" disabled={!valid} onClick={() => onSave({
          ...form,
          code: form.code.toUpperCase(),
          discountPercent: Number(form.discountPercent),
          maxUses: form.maxUses ? Number(form.maxUses) : null,
        })}>Créer le code</Button>
      </>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14 }}>
          <Field label="Code" required hint="3 caractères minimum, en majuscules">
            <TextInput value={form.code} onChange={(v) => set('code', v.toUpperCase().replace(/\s/g, ''))} placeholder="CARTHAGE25" mono />
          </Field>
          <Field label="Réduction (%)" required>
            <TextInput value={form.discountPercent} onChange={(v) => set('discountPercent', v.replace(/[^0-9]/g, ''))} placeholder="25" mono />
          </Field>
        </div>
        <Field label="Événement concerné">
          <Select value={form.eventId} onChange={(v) => {
            const ev = DATA.events.find((e) => e.id === v);
            setForm((f) => ({ ...f, eventId: v, event: ev ? ev.title : 'Toutes les soirées' }));
          }}>
            <option value="">Toutes les soirées</option>
            {DATA.events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </Select>
        </Field>
        <Field label="Nombre d'utilisations max" hint="Laisser vide pour illimité">
          <TextInput value={form.maxUses} onChange={(v) => set('maxUses', v.replace(/[^0-9]/g, ''))} placeholder="∞" mono />
        </Field>
      </div>
    </Modal>
  );
}

export default function PromosPage({ toast }) {
  const [promos, setPromos] = useState(DATA.promos);
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);

  const filtered = promos.filter((p) => !q || `${p.code} ${p.event}`.toLowerCase().includes(q.toLowerCase()));

  function toggle(p) {
    setPromos((list) => list.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x)));
    toast(p.isActive ? `Code ${p.code} désactivé` : `Code ${p.code} activé`, p.isActive ? 'warn' : 'success');
  }
  function create(p) {
    setPromos((list) => [{ ...p, id: 'p' + Date.now(), usedCount: 0, isActive: true }, ...list]);
    setCreating(false);
    toast(`Code promo ${p.code} créé`);
  }
  function copyCode(code) {
    navigator.clipboard && navigator.clipboard.writeText(code);
    toast(`Code ${code} copié`);
  }

  const activeCount    = promos.filter((p) => p.isActive).length;
  const totalRedeemed  = promos.reduce((s, p) => s + p.usedCount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'pageIn .3s ease' }}>
      <PageHeader title="Codes promo"
        subtitle="Créez et suivez les réductions appliquées aux événements."
        actions={<Button variant="primary" icon="plus" onClick={() => setCreating(true)}>Nouveau code</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        <StatCard label="Codes actifs"      value={activeCount} sub={`${promos.length} au total`} icon="tag" accent />
        <StatCard label="Utilisations"      value={totalRedeemed.toLocaleString('fr-FR')} sub="toutes campagnes" icon="checkCircle" />
        <StatCard label="Réduction moyenne" value={`${Math.round(promos.reduce((s, p) => s + p.discountPercent, 0) / promos.length)}%`} sub="par code" icon="sparkles" />
      </div>

      <Card pad={0}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '18px 20px' }}>
          <SearchInput value={q} onChange={setQ} placeholder="Code ou événement…" width={300} />
          <div style={{ flex: 1 }} />
          <span className="caption">{filtered.length} code{filtered.length > 1 ? 's' : ''}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--hairline-soft)', borderBottom: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
                {['Code','Réduction','Événement','Utilisation','Validité','Statut',''].map((h, i) => (
                  <th key={i} style={{ textAlign: i === 1 ? 'right' : 'left', padding: '11px 20px', fontSize: 11.5, fontWeight: 700,
                    letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const usage = p.maxUses ? p.usedCount / p.maxUses : null;
                const full  = usage != null && usage >= 1;
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--hairline-soft)', opacity: p.isActive ? 1 : 0.55 }}>
                    <td style={{ padding: '14px 20px' }}>
                      <button onClick={() => copyCode(p.code)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--surface-strong)', border: 'none', borderRadius: 'var(--r-sm)', padding: '6px 11px', cursor: 'pointer' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--hairline)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--surface-strong)'; }}>
                        <span className="mono" style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: '.03em' }}>{p.code}</span>
                        <Icon name="copy" size={13} style={{ color: 'var(--muted)' }} />
                      </button>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 11px', borderRadius: 'var(--r-full)',
                        background: 'var(--accent-soft)', color: 'var(--accent)', fontWeight: 700, fontSize: 13 }}>−{p.discountPercent}%</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}><span className="body-sm" style={{ color: 'var(--ink)' }}>{p.event}</span></td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ minWidth: 150 }}>
                        <div className="body-sm tnum" style={{ marginBottom: 5 }}>
                          {p.usedCount.toLocaleString('fr-FR')} <span style={{ color: 'var(--muted-soft)' }}>/ {p.maxUses ? p.maxUses.toLocaleString('fr-FR') : '∞'}</span>
                        </div>
                        {usage != null && <ProgressBar value={usage} color={full ? 'var(--error)' : 'var(--ink)'} height={5} />}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div className="caption">
                        {formatDate(p.validFrom, { day: 'numeric', month: 'short' })} → {formatDate(p.validUntil, { day: 'numeric', month: 'short' })}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <StatusPill status={full ? 'INACTIVE' : p.isActive ? 'ACTIVE' : 'INACTIVE'} label={full ? 'Épuisé' : undefined} dot={p.isActive && !full} />
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <Button size="sm" variant={p.isActive ? 'secondary' : 'primary'} onClick={() => toggle(p)}>
                        {p.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon="tag" title="Aucun code promo" body="Aucun code ne correspond à la recherche." />}
        </div>
      </Card>

      {creating && <PromoEditor onClose={() => setCreating(false)} onSave={create} />}
    </div>
  );
}
