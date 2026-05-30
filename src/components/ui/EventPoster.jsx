import Icon from '../icons/Icon';

export function CategoryChip({ category }) {
  const isSport = category === 'SPORT';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, height: 22, padding: '0 9px',
      borderRadius: 'var(--r-full)', fontSize: 11.5, fontWeight: 600,
      background: 'var(--surface-strong)', color: 'var(--body)',
    }}>
      <Icon name={isSport ? 'whistle' : 'music'} size={12} />
      {isSport ? 'Sport' : 'Culture'}
    </span>
  );
}

export function EventPoster({ event, size = 52, radius = 'var(--r-md)' }) {
  const h = event.hue || 14;
  return (
    <div style={{
      width: size, height: size, borderRadius: radius, flexShrink: 0,
      display: 'grid', placeItems: 'center', fontSize: size * 0.46,
      background: `linear-gradient(145deg, hsl(${h} 70% 58%), hsl(${(h + 28) % 360} 68% 44%))`,
      boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.06)',
    }}>
      <span style={{ filter: 'saturate(1.1)' }}>{event.emoji}</span>
    </div>
  );
}
