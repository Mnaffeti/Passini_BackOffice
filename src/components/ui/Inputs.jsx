import { useState } from 'react';
import Icon from '../icons/Icon';

const inputStyle = {
  height: 46, padding: '0 14px', borderRadius: 'var(--r-sm)', border: '1px solid var(--hairline)',
  fontSize: 14.5, color: 'var(--ink)', background: 'var(--canvas)', width: '100%', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s', fontFamily: 'var(--font)',
};

export function Field({ label, hint, error, children, required }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      {label && <span className="title-sm">{label}{required && <span style={{ color: 'var(--accent)' }}> *</span>}</span>}
      {children}
      {error
        ? <span style={{ fontSize: 12.5, color: 'var(--error)' }}>{error}</span>
        : hint ? <span className="caption">{hint}</span>
        : null}
    </label>
  );
}

export function TextInput({ value, onChange, placeholder, type = 'text', prefix, mono, ...rest }) {
  const [f, setF] = useState(false);
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      {prefix && <span style={{ position: 'absolute', left: 14, color: 'var(--muted)', fontSize: 14, pointerEvents: 'none' }}>{prefix}</span>}
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange && onChange(e.target.value)}
        onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ ...inputStyle, paddingLeft: prefix ? 32 : 14,
          fontFamily: mono ? 'var(--mono)' : 'var(--font)',
          borderColor: f ? 'var(--ink)' : 'var(--hairline)', borderWidth: f ? 2 : 1 }}
        {...rest}
      />
    </div>
  );
}

export function Select({ value, onChange, children, ...rest }) {
  const [f, setF] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <select
        value={value} onChange={(e) => onChange && onChange(e.target.value)}
        onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ ...inputStyle, appearance: 'none', paddingRight: 38, cursor: 'pointer',
          borderColor: f ? 'var(--ink)' : 'var(--hairline)', borderWidth: f ? 2 : 1 }}
        {...rest}
      >
        {children}
      </select>
      <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }}>
        <Icon name="chevronDown" size={16} />
      </span>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher…', width = 280 }) {
  const [f, setF] = useState(false);
  return (
    <div style={{ position: 'relative', width }}>
      <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}>
        <Icon name="search" size={16} />
      </span>
      <input
        value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{ ...inputStyle, height: 42, paddingLeft: 38, borderRadius: 'var(--r-full)',
          borderColor: f ? 'var(--ink)' : 'var(--hairline)', borderWidth: f ? 2 : 1 }}
      />
    </div>
  );
}
