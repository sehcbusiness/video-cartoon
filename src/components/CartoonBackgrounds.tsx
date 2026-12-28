import React from 'react';

export const OUTLINE = '#0F1117';

export const NoirBackdrop: React.FC<{
  id: string;
  topColor: string;
  midColor?: string;
  bottomColor: string;
}> = ({id, topColor, midColor, bottomColor}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={topColor} />
        {midColor && <stop offset="52%" stopColor={midColor} />}
        <stop offset="100%" stopColor={bottomColor} />
      </linearGradient>
    </defs>
    <rect x={-120} y={-120} width={1320} height={2160} fill={`url(#${id})`} />
  </>
);

export const CitySkyline: React.FC<{
  yBase?: number;
  fill?: string;
  windowColor?: string;
  offsetX?: number;
}> = ({yBase = 1040, fill = '#0B1224', windowColor = '#FFB703', offsetX = 0}) => {
  const towers = [
    {x: -40, w: 120, h: 280},
    {x: 90, w: 95, h: 390},
    {x: 195, w: 130, h: 310},
    {x: 335, w: 85, h: 460},
    {x: 430, w: 140, h: 340},
    {x: 580, w: 105, h: 420},
    {x: 695, w: 135, h: 295},
    {x: 840, w: 95, h: 440},
    {x: 945, w: 160, h: 330},
  ];
  return (
    <g transform={`translate(${offsetX}, 0)`}>
      {towers.map((t, idx) => (
        <g key={idx}>
          <rect
            x={t.x}
            y={yBase - t.h}
            width={t.w}
            height={t.h + 900}
            fill={fill}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {Array.from({length: 6}).map((_, row) =>
            Array.from({length: 3}).map((__, col) => {
              const lit = (idx * 7 + row * 3 + col * 5) % 4 === 0;
              if (!lit) return null;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={t.x + 16 + col * 24}
                  y={yBase - t.h + 28 + row * 36}
                  width={12}
                  height={16}
                  rx={2}
                  fill={windowColor}
                  opacity={0.75}
                />
              );
            })
          )}
        </g>
      ))}
    </g>
  );
};

export const BlueprintGrid: React.FC<{opacity?: number; color?: string}> = ({
  opacity = 0.22,
  color = '#60A5FA',
}) => (
  <g opacity={opacity}>
    {Array.from({length: 16}).map((_, idx) => (
      <line
        key={`v-${idx}`}
        x1={idx * 80 - 60}
        y1={-100}
        x2={idx * 80 - 60}
        y2={2020}
        stroke={color}
        strokeWidth={idx % 4 === 0 ? 3 : 1.5}
      />
    ))}
    {Array.from({length: 26}).map((_, idx) => (
      <line
        key={`h-${idx}`}
        x1={-100}
        y1={idx * 80 - 60}
        x2={1180}
        y2={idx * 80 - 60}
        stroke={color}
        strokeWidth={idx % 4 === 0 ? 3 : 1.5}
      />
    ))}
  </g>
);

export const AirportRunway: React.FC<{
  yHorizon?: number;
  frame: number;
  lampColor?: string;
}> = ({yHorizon = 940, frame, lampColor = '#FFB703'}) => {
  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.2);
  return (
    <g>
      {/* Tarmac */}
      <rect x={-120} y={yHorizon} width={1320} height={1100} fill="#141824" stroke={OUTLINE} strokeWidth={5} />
      {/* Perspective runway */}
      <polygon
        points={`420,${yHorizon} 660,${yHorizon} 1180,1920 -100,1920`}
        fill="#1E2433"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Dashed center line */}
      {Array.from({length: 7}).map((_, i) => {
        const shift = ((frame * 0.08 + i * 0.16) % 1);
        const y = yHorizon + 40 + shift * shift * 920;
        const h = 18 + shift * 52;
        const w = 6 + shift * 16;
        return (
          <rect
            key={i}
            x={540 - w / 2}
            y={y}
            width={w}
            height={h}
            rx={4}
            fill="#FFD60A"
            opacity={0.75}
          />
        );
      })}
      {/* Sodium-vapor runway side lights */}
      {Array.from({length: 5}).map((_, i) => {
        const t = (i + 1) / 5.4;
        const y = yHorizon + t * t * 650;
        const spread = 130 + t * 470;
        const r = 6 + t * 11;
        return (
          <g key={i}>
            <circle cx={540 - spread} cy={y} r={r * 2.4} fill={lampColor} opacity={0.18 * pulse} />
            <circle cx={540 - spread} cy={y} r={r} fill={lampColor} stroke={OUTLINE} strokeWidth={2.5} />
            <circle cx={540 + spread} cy={y} r={r * 2.4} fill={lampColor} opacity={0.18 * pulse} />
            <circle cx={540 + spread} cy={y} r={r} fill={lampColor} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        );
      })}
      {/* JFK Control Tower silhouette */}
      <g transform="translate(830, 620)">
        <rect x={28} y={70} width={34} height={260} fill="#10172A" stroke={OUTLINE} strokeWidth={5} />
        <polygon points="0,70 90,70 112,20 -22,20" fill="#1C2541" stroke={OUTLINE} strokeWidth={5} />
        <rect x={4} y={32} width={82} height={24} rx={4} fill="#FFD60A" opacity={0.75} stroke={OUTLINE} strokeWidth={3} />
        <line x1={45} y1={20} x2={45} y2={-48} stroke={OUTLINE} strokeWidth={5} />
        <circle cx={45} cy={-50} r={9} fill="#E63946" opacity={0.55 + 0.45 * Math.sin(frame * 0.28)} />
        <circle cx={45} cy={-50} r={24} fill="#E63946" opacity={0.18 + 0.16 * Math.sin(frame * 0.28)} />
      </g>
    </g>
  );
};

export const AnalogClock: React.FC<{
  x: number;
  y: number;
  radius?: number;
  hourAngle: number;
  minuteAngle: number;
  accent?: string;
  label?: string;
  glow?: boolean;
}> = ({x, y, radius = 175, hourAngle, minuteAngle, accent = '#E63946', label, glow = true}) => (
  <g transform={`translate(${x}, ${y})`}>
    {glow && <circle cx={0} cy={0} r={radius + 36} fill="#FFD60A" opacity={0.14} />}
    <circle cx={0} cy={0} r={radius + 14} fill="#1E293B" stroke={OUTLINE} strokeWidth={9} />
    <circle cx={0} cy={0} r={radius} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={7} />
    {/* Tick marks */}
    {Array.from({length: 12}).map((_, idx) => {
      const ang = (idx * 30 * Math.PI) / 180;
      const isMajor = idx % 3 === 0;
      const r1 = radius - (isMajor ? 34 : 22);
      const r2 = radius - 10;
      return (
        <line
          key={idx}
          x1={Math.sin(ang) * r1}
          y1={-Math.cos(ang) * r1}
          x2={Math.sin(ang) * r2}
          y2={-Math.cos(ang) * r2}
          stroke={OUTLINE}
          strokeWidth={isMajor ? 9 : 5}
          strokeLinecap="round"
        />
      );
    })}
    {/* Hour hand */}
    <g transform={`rotate(${hourAngle})`}>
      <line x1={0} y1={14} x2={0} y2={-radius * 0.52} stroke={OUTLINE} strokeWidth={14} strokeLinecap="round" />
    </g>
    {/* Minute hand */}
    <g transform={`rotate(${minuteAngle})`}>
      <line x1={0} y1={18} x2={0} y2={-radius * 0.74} stroke={accent} strokeWidth={10} strokeLinecap="round" />
    </g>
    <circle cx={0} cy={0} r={14} fill={accent} stroke={OUTLINE} strokeWidth={5} />
    {label && (
      <g transform={`translate(0, ${radius + 52})`}>
        <rect x={-110} y={-28} width={220} height={54} rx={14} fill={OUTLINE} />
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fill="#FFD60A"
          fontSize={36}
          fontWeight={900}
          fontFamily="Montserrat, sans-serif"
        >
          {label}
        </text>
      </g>
    )}
  </g>
);

export const RotaryPhone: React.FC<{
  x: number;
  y: number;
  scale?: number;
  shake?: number;
  ringFrame?: number;
}> = ({x, y, scale = 1, shake = 0, ringFrame = 0}) => {
  const wave1 = (ringFrame * 0.04) % 1;
  const wave2 = ((ringFrame * 0.04) + 0.5) % 1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Sound waves */}
      {ringFrame > 0 && (
        <>
          <circle
            cx={0}
            cy={-40}
            r={120 + wave1 * 180}
            fill="none"
            stroke="#FFD60A"
            strokeWidth={7}
            opacity={(1 - wave1) * 0.75}
          />
          <circle
            cx={0}
            cy={-40}
            r={120 + wave2 * 180}
            fill="none"
            stroke="#E63946"
            strokeWidth={7}
            opacity={(1 - wave2) * 0.75}
          />
        </>
      )}
      <g transform={`rotate(${shake})`}>
        {/* Phone body */}
        <path
          d="M -115 95 L -82 -20 Q 0 -46 82 -20 L 115 95 Q 118 125 82 125 L -82 125 Q -118 125 -115 95 Z"
          fill="#1F2937"
          stroke={OUTLINE}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* Highlight */}
        <path d="M -85 88 L -64 -2 Q -20 -18 22 -14" fill="none" stroke="#475569" strokeWidth={6} strokeLinecap="round" />
        {/* Rotary dial */}
        <circle cx={0} cy={46} r={54} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={6} />
        <circle cx={0} cy={46} r={24} fill="#1F2937" stroke={OUTLINE} strokeWidth={5} />
        {Array.from({length: 9}).map((_, idx) => {
          const ang = (-140 + idx * 32) * (Math.PI / 180);
          return (
            <circle
              key={idx}
              cx={Math.cos(ang) * 39}
              cy={46 + Math.sin(ang) * 39}
              r={6.5}
              fill="#0F1117"
            />
          );
        })}
        {/* Handset lifted slightly when ringing */}
        <g transform={`translate(0, ${-Math.abs(shake) * 2.2 - 18}) rotate(${shake * 1.4})`}>
          <path
            d="M -145 -18 Q -152 -78 -80 -80 L 80 -80 Q 152 -78 145 -18 L 106 -14 Q 100 -42 62 -44 L -62 -44 Q -100 -42 -106 -14 Z"
            fill="#E63946"
            stroke={OUTLINE}
            strokeWidth={8}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  );
};

export const CashBundle: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
}> = ({x, y, scale = 1, rotation = 0}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <rect x={-58} y={-20} width={116} height={54} rx={8} fill="#047857" stroke={OUTLINE} strokeWidth={5} />
    <rect x={-58} y={-32} width={116} height={46} rx={8} fill="#10B981" stroke={OUTLINE} strokeWidth={5} />
    <rect x={-16} y={-32} width={32} height={46} fill="#FFD60A" stroke={OUTLINE} strokeWidth={4} />
    <circle cx={0} cy={-9} r={10} fill="#047857" />
    <text
      x={0}
      y={-3}
      textAnchor="middle"
      fill="#FFD60A"
      fontSize={16}
      fontWeight={900}
      fontFamily="Montserrat, sans-serif"
    >
      $
    </text>
  </g>
);

export const FlyingBills: React.FC<{
  frame: number;
  count?: number;
  speed?: number;
  opacity?: number;
  direction?: 'up' | 'drift';
}> = ({frame, count = 12, speed = 1, opacity = 0.85, direction = 'drift'}) => (
  <g opacity={opacity}>
    {Array.from({length: count}).map((_, idx) => {
      const seed = idx * 173 + 51;
      const baseX = (seed * 3) % 1020 + 30;
      const sway = Math.sin(frame * 0.05 * speed + idx * 1.4) * 52;
      const y =
        direction === 'up'
          ? 1250 - ((frame * (2.4 + (idx % 4) * 0.8) * speed + seed * 3) % 1400)
          : ((frame * (2.6 + (idx % 4) * 0.9) * speed + seed * 3) % 1400) - 100;
      const rot = Math.sin(frame * 0.07 + idx * 2.1) * 32 + idx * 17;
      const s = 0.55 + (idx % 3) * 0.16;
      return (
        <g key={idx} transform={`translate(${baseX + sway}, ${y}) rotate(${rot}) scale(${s})`}>
          <rect x={-38} y={-18} width={76} height={36} rx={5} fill="#10B981" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-26} y={-10} width={52} height={20} rx={3} fill="#34D399" opacity={0.7} />
          <circle cx={0} cy={0} r={8} fill="#065F46" />
        </g>
      );
    })}
  </g>
);

export const SpotlightCone: React.FC<{
  cx: number;
  topY: number;
  bottomWidth: number;
  bottomY: number;
  color?: string;
  opacity?: number;
}> = ({cx, topY, bottomWidth, bottomY, color = '#FFE699', opacity = 0.18}) => (
  <polygon
    points={`${cx - 18},${topY} ${cx + 18},${topY} ${cx + bottomWidth / 2},${bottomY} ${cx - bottomWidth / 2},${bottomY}`}
    fill={color}
    opacity={opacity}
    pointerEvents="none"
  />
);

export const SpeedLines: React.FC<{
  frame: number;
  color?: string;
  count?: number;
  vertical?: boolean;
}> = ({frame, color = 'rgba(255,255,255,0.32)', count = 14, vertical = false}) => (
  <g>
    {Array.from({length: count}).map((_, idx) => {
      const seed = (idx * 173 + 97) % 1000;
      const offset = ((frame * (24 + (idx % 5) * 6) + seed * 2) % 1600) - 200;
      if (vertical) {
        const x = 40 + ((idx * 97 + (idx % 3) * 41) % 1000);
        const len = 120 + (idx % 4) * 50;
        return (
          <line
            key={idx}
            x1={x}
            y1={offset}
            x2={x}
            y2={offset + len}
            stroke={color}
            strokeWidth={4 + (idx % 3) * 2}
            strokeLinecap="round"
          />
        );
      }
      const y = 260 + ((idx * 91) % 860);
      const len = 150 + (idx % 4) * 65;
      return (
        <line
          key={idx}
          x1={offset}
          y1={y}
          x2={offset + len}
          y2={y}
          stroke={color}
          strokeWidth={4 + (idx % 3) * 2}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

export const AmbientDust: React.FC<{
  frame: number;
  count?: number;
  color?: string;
}> = ({frame, count = 20, color = '#FDE68A'}) => (
  <g opacity={0.45}>
    {Array.from({length: count}).map((_, idx) => {
      const x = ((idx * 151 + 40 + Math.sin(frame * 0.02 + idx) * 28) % 1040) + 20;
      const y = 180 + ((idx * 89 + frame * (0.4 + (idx % 3) * 0.25)) % 980);
      const r = 2.5 + (idx % 3) * 2;
      return <circle key={idx} cx={x} cy={y} r={r} fill={color} opacity={0.35 + (idx % 4) * 0.14} />;
    })}
  </g>
);
