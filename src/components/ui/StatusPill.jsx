export const STATUS_MAP = {
  PUBLISHED: { label: 'Publié',      c: 'var(--success)', bg: 'var(--success-soft)' },
  DRAFT:     { label: 'Brouillon',   c: 'var(--muted)',   bg: 'var(--surface-strong)' },
  CANCELLED: { label: 'Annulé',      c: 'var(--error)',   bg: 'var(--error-soft)' },
  COMPLETED: { label: 'Terminé',     c: 'var(--info)',    bg: 'var(--info-soft)' },
  PAID:      { label: 'Payée',       c: 'var(--success)', bg: 'var(--success-soft)' },
  PENDING:   { label: 'En attente',  c: 'var(--warning)', bg: 'var(--warning-soft)' },
  FAILED:    { label: 'Échouée',     c: 'var(--error)',   bg: 'var(--error-soft)' },
  REFUNDED:  { label: 'Remboursée',  c: 'var(--info)',    bg: 'var(--info-soft)' },
  ACTIVE:    { label: 'Actif',       c: 'var(--success)', bg: 'var(--success-soft)' },
  INACTIVE:  { label: 'Désactivé',   c: 'var(--muted)',   bg: 'var(--surface-strong)' },
  CUSTOMER:  { label: 'Client',      c: 'var(--body)',    bg: 'var(--surface-strong)' },
  AGENT:     { label: 'Agent',       c: 'var(--info)',    bg: 'var(--info-soft)' },
  ADMIN:     { label: 'Admin',       c: 'var(--accent)',  bg: 'var(--accent-soft)' },
};

export default function StatusPill({ status, label, dot }) {
  const s = STATUS_MAP[status] || { label: label || status, c: 'var(--muted)', bg: 'var(--surface-strong)' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, height: 24, padding: '0 10px',
      borderRadius: 'var(--r-full)', background: s.bg, color: s.c, fontSize: 12, fontWeight: 600,
      letterSpacing: '.01em', whiteSpace: 'nowrap',
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 99, background: s.c, animation: status === 'PENDING' ? 'pulseDot 1.4s infinite' : 'none' }} />}
      {label || s.label}
    </span>
  );
}
