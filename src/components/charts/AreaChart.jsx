import { useRef, useState, useEffect } from 'react';

export default function AreaChart({ data, labels, height = 240, color = 'var(--accent)', valueFmt }) {
  const ref = useRef(null);
  const [w, setW] = useState(680);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(e[0].contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const padX = 8, padTop = 16, padBottom = 28;
  const max = Math.max(...data) * 1.12, min = 0;
  const range = max - min || 1;
  const innerW = w - padX * 2;
  const step = innerW / (data.length - 1);
  const H = height;
  const y = (v) => padTop + (1 - (v - min) / range) * (H - padTop - padBottom);
  const x = (i) => padX + i * step;
  const pts = data.map((v, i) => [x(i), y(v)]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1)} ${H - padBottom} L${padX} ${H - padBottom} Z`;
  const gridVals = [0, 0.25, 0.5, 0.75, 1].map((f) => min + f * range);

  return (
    <div ref={ref} style={{ width: '100%', position: 'relative' }}>
      <svg width={w} height={H} style={{ display: 'block', overflow: 'visible' }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const idx = Math.round((mx - padX) / step);
          if (idx >= 0 && idx < data.length) setHover(idx);
        }}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.16" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridVals.map((gv, i) => (
          <g key={i}>
            <line x1={padX} x2={w - padX} y1={y(gv)} y2={y(gv)} stroke="var(--hairline-soft)" strokeWidth="1" />
            <text x={0} y={y(gv) - 4} fontSize="10.5" fill="var(--muted-soft)" fontFamily="var(--font)">
              {valueFmt ? valueFmt(gv) : Math.round(gv)}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#areaFill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          style={{ strokeDasharray: 2000, strokeDashoffset: 2000, animation: 'drawLine 1.1s ease forwards' }} />
        {labels && labels.map((lb, i) => (i % Math.ceil(data.length / 7) === 0 || i === data.length - 1) && (
          <text key={i} x={x(i)} y={H - 8} fontSize="10.5" fill="var(--muted)" textAnchor="middle" fontFamily="var(--font)">{lb}</text>
        ))}
        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padTop} y2={H - padBottom} stroke="var(--ink)" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
            <circle cx={x(hover)} cy={y(data[hover])} r="5" fill="var(--canvas)" stroke={color} strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {hover != null && (
        <div style={{ position: 'absolute', top: Math.max(0, y(data[hover]) - 52),
          left: Math.min(w - 130, Math.max(0, x(hover) - 60)),
          background: 'var(--ink)', color: '#fff', padding: '7px 11px', borderRadius: 'var(--r-sm)',
          fontSize: 12, pointerEvents: 'none', whiteSpace: 'nowrap', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontWeight: 700 }}>{valueFmt ? valueFmt(data[hover]) : data[hover]}</div>
          {labels && <div style={{ opacity: .7, fontSize: 11 }}>{labels[hover]}</div>}
        </div>
      )}
    </div>
  );
}
