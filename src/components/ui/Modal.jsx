import { useEffect } from 'react';
import { IconButton } from './Button';

export default function Modal({ open, onClose, title, subtitle, children, footer, width = 560 }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,.5)',
      display: 'grid', placeItems: 'center', padding: 24, animation: 'fadeIn .15s ease',
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '100%', maxWidth: width, maxHeight: '88vh', background: 'var(--canvas)',
        borderRadius: 'var(--r-lg)', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column',
        animation: 'scaleIn .2s cubic-bezier(.2,.8,.3,1)', overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          padding: '22px 24px', borderBottom: '1px solid var(--hairline-soft)' }}>
          <div>
            <h3 className="display-md">{title}</h3>
            {subtitle && <p className="body-sm" style={{ marginTop: 4 }}>{subtitle}</p>}
          </div>
          <IconButton name="x" onClick={onClose} size={34} title="Fermer" />
        </div>
        <div style={{ padding: 24, overflowY: 'auto' }}>{children}</div>
        {footer && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10,
            padding: '16px 24px', borderTop: '1px solid var(--hairline-soft)', background: 'var(--surface-soft)' }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
