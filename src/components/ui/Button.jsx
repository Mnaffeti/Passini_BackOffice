import { useState } from 'react';
import Icon from '../icons/Icon';

export function Button({
  variant = 'primary', size = 'md', icon, iconRight,
  children, onClick, disabled, type = 'button', full, style = {},
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    fontWeight: 600, borderRadius: 'var(--r-sm)', border: '1px solid transparent',
    cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all .15s ease',
    whiteSpace: 'nowrap', width: full ? '100%' : 'auto', fontFamily: 'var(--font)',
  };
  const sizes = {
    sm: { height: 34, padding: '0 12px', fontSize: 13 },
    md: { height: 42, padding: '0 18px', fontSize: 14.5 },
    lg: { height: 50, padding: '0 24px', fontSize: 16 },
  };
  const variants = {
    primary:   { background: 'var(--accent)',          color: 'var(--on-accent)' },
    dark:      { background: 'var(--ink)',              color: '#fff' },
    secondary: { background: 'var(--canvas)',           color: 'var(--ink)', borderColor: 'var(--border-strong)' },
    ghost:     { background: 'transparent',             color: 'var(--ink)' },
    soft:      { background: 'var(--surface-strong)',   color: 'var(--ink)' },
    danger:    { background: 'var(--canvas)',           color: 'var(--error)', borderColor: 'var(--error)' },
  };
  const hov = {
    primary:   { background: 'var(--accent-active)' },
    dark:      { background: '#000' },
    secondary: { background: 'var(--surface-soft)', borderColor: 'var(--ink)' },
    ghost:     { background: 'var(--surface-strong)' },
    soft:      { background: 'var(--hairline)' },
    danger:    { background: 'var(--error-soft)' },
  };
  const [hover, setHover] = useState(false);

  return (
    <button
      type={type} onClick={disabled ? undefined : onClick} disabled={disabled}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="focusable"
      style={{ ...base, ...sizes[size], ...variants[variant], ...(hover && !disabled ? hov[variant] : {}), opacity: disabled ? 0.5 : 1, ...style }}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 16 : 18} />}
    </button>
  );
}

export function IconButton({ name, onClick, title, size = 38, active, danger, style = {} }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button" onClick={onClick} title={title} aria-label={title}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="focusable"
      style={{
        width: size, height: size, borderRadius: 'var(--r-full)', display: 'grid', placeItems: 'center',
        border: '1px solid', borderColor: hover || active ? 'var(--ink)' : 'var(--hairline)',
        background: hover ? 'var(--surface-soft)' : 'var(--canvas)',
        color: danger ? 'var(--error)' : 'var(--ink)', transition: 'all .15s', ...style,
      }}
    >
      <Icon name={name} size={size < 34 ? 15 : 17} />
    </button>
  );
}
