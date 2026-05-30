import Icon from '../icons/Icon';

export default function Toast({ toast }) {
  if (!toast) return null;
  const icon  = toast.kind === 'error' ? 'xCircle' : toast.kind === 'warn' ? 'alert' : 'checkCircle';
  const color = toast.kind === 'error' ? 'var(--error)' : toast.kind === 'warn' ? 'var(--warning)' : 'var(--success)';
  return (
    <div style={{
      position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 2000,
      display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px 13px 15px',
      background: 'var(--ink)', color: '#fff', borderRadius: 'var(--r-md)', boxShadow: 'var(--shadow-lg)',
      animation: 'fadeUp .25s ease', maxWidth: 440,
    }}>
      <span style={{ color }}><Icon name={icon} size={20} /></span>
      <span style={{ fontSize: 14, fontWeight: 500 }}>{toast.msg}</span>
    </div>
  );
}
