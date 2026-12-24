import { useId } from 'react';

interface CircularGaugeProps {
  value: number;
  max: number;
  label: string;
  sublabel?: string;
  color: string;
  size?: number;
  unit?: string;
}

export default function CircularGauge({
  value,
  max,
  label,
  sublabel,
  color,
  size = 100,
  unit = '',
}: CircularGaugeProps) {
  const uid = useId();
  const radius = size * 0.4;
  const percentage = Math.max(0, Math.min(value / max, 1));
  const segments = 16;
  const gap = 2; // degrees
  const activeSegments = Math.floor(percentage * segments);

  return (
    <div className="flex flex-col items-center preserve-3d">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <defs>
            <filter id={`glow-${uid}`}>
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Inner decorative circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 8}
            fill="none"
            stroke="#1a1a24"
            strokeWidth="1"
            strokeDasharray="2 4"
          />

          {/* Segmented Ring */}
          {Array.from({ length: segments }).map((_, i) => {
            const startAngle = (i * 360) / segments;
            const segmentAngle = 360 / segments - gap;

            const rStart = (startAngle * Math.PI) / 180;
            const rEnd = ((startAngle + segmentAngle) * Math.PI) / 180;

            const x1 = size / 2 + radius * Math.cos(rStart);
            const y1 = size / 2 + radius * Math.sin(rStart);
            const x2 = size / 2 + radius * Math.cos(rEnd);
            const y2 = size / 2 + radius * Math.sin(rEnd);

            const isActive = i < activeSegments;

            return (
              <path
                key={i}
                d={`M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`}
                fill="none"
                stroke={isActive ? color : '#1a1a24'}
                strokeWidth="6"
                filter={isActive ? `url(#glow-${uid})` : ''}
                className={isActive ? 'transition-all duration-300' : ''}
              />
            );
          })}
        </svg>

        {/* Upright centered value */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ transform: 'translateZ(12px)' }}
        >
          <span className="text-white text-[18px] font-bold font-mono leading-none flex items-start gap-0.5">
            {value}
            <span className="text-[8px] text-hud-text-dim mt-1">{unit}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center mt-1">
        <span className="text-hud-text text-[10px] font-display font-bold tracking-[0.2em]">
          {label}
        </span>
        {sublabel && (
          <span className="text-hud-red text-[8px] font-mono tracking-widest bg-hud-red/10 px-1 mt-0.5">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
