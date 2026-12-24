import { useState, useEffect, useId } from 'react';

interface LiveGraphProps {
  color?: string;
  height?: number;
  volatility?: number;
}

export default function LiveGraph({
  color = '#00ff66',
  height = 56,
  volatility = 0.36,
}: LiveGraphProps) {
  const uid = useId();
  const [points, setPoints] = useState<number[]>(() =>
    Array.from({ length: 48 }, () => 0.35 + Math.random() * volatility)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setPoints((prev) => {
        const last = prev[prev.length - 1] ?? 0.5;
        const delta = (Math.random() - 0.5) * volatility * 0.7;
        const next = Math.max(0.18, Math.min(0.88, last + delta));
        return [...prev.slice(1), next];
      });
    }, 180);
    return () => clearInterval(interval);
  }, [volatility]);

  const w = 300;
  const h = height;
  const linePoints = points
    .map((p, i) => `${(i / (points.length - 1)) * w},${h - p * h}`)
    .join(' ');
  const areaPoints = `0,${h} ${linePoints} ${w},${h}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full block"
      style={{ height }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`graphFill-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`graphLine-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="55%" stopColor={color} stopOpacity="0.85" />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((y) => (
        <line
          key={y}
          x1="0"
          y1={h * y}
          x2={w}
          y2={h * y}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="0.6"
          strokeDasharray="3,4"
        />
      ))}

      <polygon points={areaPoints} fill={`url(#graphFill-${uid})`} />
      <polyline
        points={linePoints}
        fill="none"
        stroke={`url(#graphLine-${uid})`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx={w - 2} cy={h - points[points.length - 1] * h} r="3" fill={color}>
        <animate attributeName="r" values="2.5;4.5;2.5" dur="1.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.45;1" dur="1.4s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
