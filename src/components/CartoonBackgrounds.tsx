import React from 'react';

const OUTLINE = '#141414';

export const SkyBackdrop: React.FC<{
  id: string;
  topColor: string;
  midColor?: string;
  bottomColor: string;
}> = ({id, topColor, midColor, bottomColor}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={topColor} />
        {midColor && <stop offset="55%" stopColor={midColor} />}
        <stop offset="100%" stopColor={bottomColor} />
      </linearGradient>
    </defs>
    <rect x={-100} y={-100} width={1280} height={2120} fill={`url(#${id})`} />
  </>
);

export const CartoonCloud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  shadow?: string;
}> = ({x, y, scale = 1, fill = '#FFFFFF', shadow = '#DCE7F3'}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M -95 28 Q -120 28 -118 2 Q -116 -24 -86 -26 Q -74 -64 -32 -64 Q 0 -64 16 -40 Q 48 -52 72 -28 Q 108 -28 112 2 Q 116 28 84 28 Z"
      fill={fill}
      stroke={OUTLINE}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path
      d="M -92 14 Q -40 28 24 22 Q 72 26 98 10 Q 98 25 80 26 L -88 26 Z"
      fill={shadow}
      opacity={0.7}
    />
  </g>
);

export const LightningBolt: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
}> = ({x, y, scale = 1, rotation = 0, opacity = 1}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`} opacity={opacity}>
    <polygon
      points="0,-160 -62,-10 -8,-10 -46,160 68,-34 10,-34 52,-160"
      fill="#FFE45E"
      stroke={OUTLINE}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <polygon points="8,-135 -36,-22 8,-22 -18,108 42,-28 2,-28" fill="#FFFBE0" />
  </g>
);

export const SpeedLines: React.FC<{
  frame: number;
  color?: string;
  count?: number;
  vertical?: boolean;
}> = ({frame, color = 'rgba(255,255,255,0.45)', count = 14, vertical = true}) => (
  <g>
    {Array.from({length: count}).map((_, idx) => {
      const seed = (idx * 173 + 97) % 1000;
      const offset = ((frame * (26 + (idx % 5) * 7) + seed * 2) % 2100) - 100;
      if (vertical) {
        const x = 40 + ((idx * 97 + (idx % 3) * 41) % 1000);
        const len = 130 + (idx % 4) * 55;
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
      const y = 80 + ((idx * 137) % 1760);
      const len = 160 + (idx % 4) * 60;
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

export const JungleLayer: React.FC<{
  yBase: number;
  color: string;
  highlightColor?: string;
  offsetX?: number;
  height?: number;
  trees?: number;
}> = ({yBase, color, highlightColor, offsetX = 0, height = 340, trees = 7}) => (
  <g transform={`translate(${offsetX}, 0)`}>
    <path
      d={`M -160 ${yBase + height} L -160 ${yBase + 60} ${Array.from({length: trees + 3})
        .map((_, idx) => {
          const cx = -120 + idx * (1380 / trees);
          const peak = yBase - ((idx % 3) * 45 + (idx % 2) * 28);
          return `Q ${cx + 55} ${peak} ${cx + 125} ${yBase + 45}`;
        })
        .join(' ')} L 1400 ${yBase + height} Z`}
      fill={color}
      stroke={OUTLINE}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    {highlightColor &&
      Array.from({length: trees}).map((_, idx) => {
        const cx = 40 + idx * (1200 / trees);
        const cy = yBase + 85 + (idx % 2) * 32;
        return (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx={62 + (idx % 3) * 14}
            ry={24}
            fill={highlightColor}
            opacity={0.35}
          />
        );
      })}
  </g>
);

export const TropicalLeaf: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  fill?: string;
  vein?: string;
}> = ({x, y, scale = 1, rotation = 0, fill = '#2FB36D', vein = '#1A6E40'}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <path
      d="M 0 0 Q -65 -55 -20 -135 Q 25 -180 42 -210 Q 70 -145 58 -65 Q 48 -15 0 0 Z"
      fill={fill}
      stroke={OUTLINE}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    <path d="M 2 -4 Q 18 -95 38 -194" fill="none" stroke={vein} strokeWidth={4} strokeLinecap="round" />
    <path d="M 10 -65 L -18 -95 M 16 -102 L 45 -118 M 20 -136 L -2 -158" stroke={vein} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const SunRays: React.FC<{
  cx: number;
  cy: number;
  frame: number;
  color?: string;
  opacity?: number;
}> = ({cx, cy, frame, color = '#FFF5B8', opacity = 0.25}) => (
  <g transform={`translate(${cx}, ${cy}) rotate(${frame * 0.12})`} opacity={opacity}>
    {Array.from({length: 12}).map((_, idx) => (
      <polygon
        key={idx}
        points="0,0 -85,-1400 85,-1400"
        fill={color}
        transform={`rotate(${idx * 30})`}
      />
    ))}
  </g>
);

export const AnimatedRain: React.FC<{frame: number; count?: number; opacity?: number}> = ({
  frame,
  count = 42,
  opacity = 0.55,
}) => (
  <g opacity={opacity}>
    {Array.from({length: count}).map((_, idx) => {
      const startX = (idx * 179 + 33) % 1220 - 60;
      const startY = ((frame * (32 + (idx % 4) * 8) + idx * 149) % 2100) - 120;
      return (
        <line
          key={idx}
          x1={startX}
          y1={startY}
          x2={startX - 24}
          y2={startY + 62}
          stroke="#B8E1FF"
          strokeWidth={idx % 3 === 0 ? 4.5 : 3}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

export const RiverRipples: React.FC<{
  yStart: number;
  height: number;
  frame: number;
  color?: string;
}> = ({yStart, height, frame, color = 'rgba(255,255,255,0.45)'}) => (
  <g>
    {Array.from({length: 10}).map((_, idx) => {
      const ry = yStart + ((idx * height) / 10 + 18);
      const rx = ((frame * (4.5 + (idx % 3) * 1.4) + idx * 190) % 1300) - 120;
      const len = 75 + (idx % 3) * 45;
      return (
        <path
          key={idx}
          d={`M ${rx} ${ry} Q ${rx + len * 0.25} ${ry - 8} ${rx + len * 0.5} ${ry} T ${rx + len} ${ry}`}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

export type ParticleVariant = 'rain_mist' | 'sparks' | 'leaves' | 'light_motes' | 'spray' | 'fireflies';

export const AmbientParticles: React.FC<{
  variant: ParticleVariant;
  frame: number;
  count?: number;
  color?: string;
  secondaryColor?: string;
  opacity?: number;
}> = ({variant, frame, count = 16, color, secondaryColor, opacity = 0.85}) => {
  if (variant === 'sparks') {
    const main = color ?? '#FFE066';
    const alt = secondaryColor ?? '#FF7B29';
    return (
      <g opacity={opacity}>
        {Array.from({length: count}).map((_, idx) => {
          const seedX = (idx * 197 + 113) % 1080;
          const speed = 11 + (idx % 4) * 5;
          const y = 1780 - ((frame * speed + idx * 173) % 1750);
          const x = seedX + Math.sin(frame * 0.22 + idx * 1.7) * 34;
          const len = 14 + (idx % 3) * 10;
          const angle = Math.sin(frame * 0.15 + idx) * 24 - 16;
          return (
            <line
              key={idx}
              x1={x}
              y1={y}
              x2={x + Math.sin((angle * Math.PI) / 180) * len}
              y2={y - Math.cos((angle * Math.PI) / 180) * len}
              stroke={idx % 3 === 0 ? alt : main}
              strokeWidth={idx % 2 === 0 ? 5 : 3.5}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    );
  }

  if (variant === 'leaves') {
    const main = color ?? '#52B788';
    const alt = secondaryColor ?? '#95D5B2';
    return (
      <g opacity={opacity}>
        {Array.from({length: count}).map((_, idx) => {
          const baseX = (idx * 157 + 60) % 1080;
          const y = ((frame * (5 + (idx % 3) * 2.2) + idx * 191) % 2080) - 80;
          const x = baseX + Math.sin(frame * 0.08 + idx * 1.3) * 48;
          const rot = frame * (3.5 + (idx % 4) * 1.5) + idx * 42;
          const sc = 0.65 + (idx % 3) * 0.28;
          return (
            <g key={idx} transform={`translate(${x}, ${y}) rotate(${rot}) scale(${sc})`}>
              <path
                d="M -18 0 Q 0 -14 20 0 Q 0 14 -18 0 Z"
                fill={idx % 2 === 0 ? main : alt}
                stroke={OUTLINE}
                strokeWidth={2.8}
                strokeLinejoin="round"
              />
            </g>
          );
        })}
      </g>
    );
  }

  if (variant === 'spray' || variant === 'rain_mist') {
    const main = color ?? '#DFF6FF';
    return (
      <g opacity={opacity}>
        {Array.from({length: count}).map((_, idx) => {
          const x = (idx * 139 + 41) % 1120 - 20;
          const isMist = variant === 'rain_mist';
          const y = isMist
            ? ((frame * (18 + (idx % 4) * 6) + idx * 167) % 2060) - 70
            : 1320 + ((idx * 89) % 520) - ((frame * (6 + (idx % 3) * 3) + idx * 47) % 260);
          const r = isMist ? 4 + (idx % 3) * 2 : 5 + (idx % 4) * 2.5;
          const driftX = x + Math.sin(frame * 0.12 + idx) * (isMist ? 10 : 18);
          return (
            <circle
              key={idx}
              cx={driftX}
              cy={y}
              r={r}
              fill={main}
              opacity={0.35 + (idx % 4) * 0.12}
            />
          );
        })}
      </g>
    );
  }

  if (variant === 'fireflies') {
    const main = color ?? '#FFE66D';
    return (
      <g opacity={opacity}>
        {Array.from({length: count}).map((_, idx) => {
          const fx = 90 + ((idx * 131 + 27) % 900) + Math.sin(frame * 0.09 + idx * 1.4) * 34;
          const fy = 680 + ((idx * 157 + 53) % 1020) + Math.cos(frame * 0.07 + idx * 1.1) * 26;
          const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.24 + idx * 1.9));
          return (
            <g key={idx} opacity={pulse}>
              <circle cx={fx} cy={fy} r={16 + (idx % 2) * 5} fill={main} opacity={0.32} />
              <circle cx={fx} cy={fy} r={5} fill="#FFFBE0" />
            </g>
          );
        })}
      </g>
    );
  }

  // Default: light_motes
  const moteColor = color ?? '#FFF7C2';
  return (
    <g opacity={opacity}>
      {Array.from({length: count}).map((_, idx) => {
        const baseX = (idx * 149 + 71) % 1080;
        const speed = 1.8 + (idx % 4) * 0.9;
        const y = 1880 - ((frame * speed + idx * 163) % 1840);
        const x = baseX + Math.sin(frame * 0.06 + idx * 1.8) * 28;
        const r = 4 + (idx % 4) * 2.5;
        const twinkle = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.16 + idx));
        return (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={r}
            fill={moteColor}
            opacity={twinkle}
          />
        );
      })}
    </g>
  );
};

