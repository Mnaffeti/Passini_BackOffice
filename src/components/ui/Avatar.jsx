import { initials } from '../../lib/format';

export default function Avatar({ first, last, size = 38, src }) {
  const hue = ((first || 'A').charCodeAt(0) * 37) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: 'var(--r-full)', flexShrink: 0,
      display: 'grid', placeItems: 'center', overflow: 'hidden',
      background: src ? 'transparent' : `hsl(${hue} 42% 90%)`,
      color: `hsl(${hue} 48% 32%)`, fontWeight: 700, fontSize: size * 0.38,
    }}>
      {src
        ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : initials(first, last)}
    </div>
  );
}
