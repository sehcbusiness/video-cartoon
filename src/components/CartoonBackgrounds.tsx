import React from 'react';

export const OUTLINE = '#0F1117';

/**
 * Layer A helper: Atmospheric sky or interior wall backdrop with subtle texture/grain & optional light source.
 */
export const NoirBackdrop: React.FC<{
  id: string;
  topColor: string;
  midColor?: string;
  bottomColor: string;
  glowX?: number;
  glowY?: number;
  glowColor?: string;
  glowRadius?: number;
  showStars?: boolean;
  showClouds?: boolean;
  cloudOffset?: number;
}> = ({
  id,
  topColor,
  midColor,
  bottomColor,
  glowX,
  glowY,
  glowColor = '#FFB703',
  glowRadius = 420,
  showStars = false,
  showClouds = false,
  cloudOffset = 0,
}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={topColor} />
        {midColor && <stop offset="52%" stopColor={midColor} />}
        <stop offset="100%" stopColor={bottomColor} />
      </linearGradient>
      {glowX !== undefined && glowY !== undefined && (
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.42" />
          <stop offset="55%" stopColor={glowColor} stopOpacity="0.12" />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
      )}
    </defs>
    <rect x={-180} y={-180} width={1440} height={2280} fill={`url(#${id})`} />
    {glowX !== undefined && glowY !== undefined && (
      <circle cx={glowX} cy={glowY} r={glowRadius} fill={`url(#${id}-glow)`} />
    )}
    {showStars && (
      <g opacity={0.7}>
        {[
          [85, 190, 2.2], [190, 140, 1.8], [320, 210, 2.6], [460, 120, 1.7],
          [620, 175, 2.4], [740, 110, 2.0], [880, 200, 2.8], [990, 150, 1.8],
          [140, 310, 1.6], [270, 290, 2.0], [410, 340, 1.5], [700, 285, 2.1],
          [820, 330, 1.6], [960, 280, 2.2], [55, 420, 1.9], [1020, 390, 2.0],
        ].map(([sx, sy, sr], idx) => (
          <circle key={idx} cx={sx} cy={sy} r={sr} fill="#FEF3C7" opacity={0.45 + (idx % 3) * 0.22} />
        ))}
      </g>
    )}
    {showClouds && (
      <g opacity={0.32} transform={`translate(${cloudOffset}, 0)`}>
        {[
          [130, 330, 1.15],
          [560, 270, 1.45],
          [940, 360, 1.05],
          [280, 440, 0.9],
          [800, 465, 1.1],
        ].map(([cx, cy, s], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
            <path
              d="M -110 24 Q -135 24 -130 0 Q -120 -26 -80 -24 Q -52 -58 0 -54 Q 44 -54 68 -24 Q 112 -22 118 4 Q 120 24 85 24 Z"
              fill="#334155"
            />
          </g>
        ))}
      </g>
    )}
  </>
);

/** Subtle brick wall texture for interior scenes (Queens bar, alley, lounge). */
export const BrickWallLayer: React.FC<{
  yStart?: number;
  height?: number;
  baseColor?: string;
  mortarColor?: string;
  accentColor?: string;
}> = ({
  yStart = 0,
  height = 1040,
  baseColor = '#281B1E',
  mortarColor = '#160F11',
  accentColor = '#3A2528',
}) => {
  const rows = Math.ceil(height / 46);
  return (
    <g>
      <rect x={-160} y={yStart} width={1400} height={height} fill={baseColor} />
      {Array.from({length: rows}).map((_, r) => {
        const y = yStart + r * 46;
        const offset = (r % 2) * 52;
        return (
          <g key={r}>
            <line x1={-160} y1={y} x2={1240} y2={y} stroke={mortarColor} strokeWidth={3} />
            {Array.from({length: 14}).map((__, c) => {
              const bx = -140 + c * 104 + offset;
              const alt = (r * 7 + c * 3) % 5 === 0;
              return (
                <g key={c}>
                  {alt && <rect x={bx + 2} y={y + 2} width={98} height={42} fill={accentColor} opacity={0.55} />}
                  <line x1={bx} y1={y} x2={bx} y2={y + 46} stroke={mortarColor} strokeWidth={3} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Concrete panel wall with vertical seams & rivets for vaults, corridors, hangars, cells. */
export const ConcreteWallLayer: React.FC<{
  yStart?: number;
  height?: number;
  panelColor?: string;
  seamColor?: string;
  showRivets?: boolean;
}> = ({
  yStart = 0,
  height = 1020,
  panelColor = '#1E293B',
  seamColor = '#0F172A',
  showRivets = true,
}) => (
  <g>
    <rect x={-160} y={yStart} width={1400} height={height} fill={panelColor} />
    {Array.from({length: 8}).map((_, i) => {
      const x = -60 + i * 170;
      return (
        <g key={i}>
          <rect x={x + 6} y={yStart + 20} width={158} height={height - 40} fill="none" stroke={seamColor} strokeWidth={4} />
          {showRivets && (
            <>
              <circle cx={x + 18} cy={yStart + 36} r={3.5} fill="#475569" />
              <circle cx={x + 150} cy={yStart + 36} r={3.5} fill="#475569" />
              <circle cx={x + 18} cy={yStart + height - 36} r={3.5} fill="#475569" />
              <circle cx={x + 150} cy={yStart + height - 36} r={3.5} fill="#475569" />
            </>
          )}
        </g>
      );
    })}
    {[0.32, 0.66].map((frac, idx) => (
      <line
        key={idx}
        x1={-160}
        y1={yStart + height * frac}
        x2={1240}
        y2={yStart + height * frac}
        stroke={seamColor}
        strokeWidth={5}
      />
    ))}
  </g>
);

/** Perspective tiled/concrete interior floor with crisp vanishing-point grid lines. */
export const PerspectiveFloor: React.FC<{
  yHorizon: number;
  baseColor?: string;
  tileAltColor?: string;
  lineColor?: string;
  vanishX?: number;
  vanishY?: number;
}> = ({
  yHorizon,
  baseColor = '#171C28',
  tileAltColor = '#1F2636',
  lineColor = '#0F1117',
  vanishX = 540,
  vanishY = 580,
}) => (
  <g>
    <rect x={-180} y={yHorizon} width={1440} height={1300} fill={baseColor} stroke={OUTLINE} strokeWidth={6} />
    {/* Subtle alternating depth bands */}
    {[0.08, 0.22, 0.42, 0.68].map((t, idx) => {
      const y1 = yHorizon + t * 900;
      const h = 48 + idx * 34;
      return <rect key={idx} x={-180} y={y1} width={1440} height={h} fill={tileAltColor} opacity={0.42} />;
    })}
    {/* Horizontal perspective seams */}
    {[0.06, 0.14, 0.25, 0.39, 0.56, 0.76].map((t, idx) => (
      <line
        key={`h-${idx}`}
        x1={-180}
        y1={yHorizon + t * 950}
        x2={1260}
        y2={yHorizon + t * 950}
        stroke={lineColor}
        strokeWidth={3.5 + idx * 0.6}
        opacity={0.78}
      />
    ))}
    {/* Radial perspective lines from vanishing point */}
    {[-860, -640, -430, -230, -40, 150, 350, 560, 770].map((targetOffset, idx) => {
      const tx = vanishX + targetOffset;
      const ty = 1980;
      const k = (yHorizon - vanishY) / (ty - vanishY);
      const sx = vanishX + (tx - vanishX) * k;
      return (
        <line
          key={`v-${idx}`}
          x1={sx}
          y1={yHorizon}
          x2={tx}
          y2={ty}
          stroke={lineColor}
          strokeWidth={4}
          opacity={0.72}
        />
      );
    })}
  </g>
);

/** Window with Venetian blinds casting light shafts (offices, rooms, bars). */
export const VenetianWindow: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  skyColor?: string;
  cityColor?: string;
  frameColor?: string;
  showShaft?: boolean;
}> = ({
  x,
  y,
  w = 240,
  h = 310,
  skyColor = '#102142',
  cityColor = '#091022',
  frameColor = '#334155',
  showShaft = true,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {showShaft && (
      <polygon
        points={`${-w / 2},${h / 2} ${w / 2},${h / 2} ${w / 2 + 230},${h / 2 + 460} ${-w / 2 + 120},${h / 2 + 460}`}
        fill="#BAE6FD"
        opacity={0.07}
      />
    )}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={skyColor} stroke={OUTLINE} strokeWidth={8} />
    {/* Mini skyline silhouette outside */}
    <path
      d={`M ${-w / 2 + 6} ${h / 2 - 6} L ${-w / 2 + 6} ${h / 2 - 90} L ${-w / 2 + 52} ${h / 2 - 90} L ${-w / 2 + 52} ${h / 2 - 145} L ${-w / 2 + 110} ${h / 2 - 145} L ${-w / 2 + 110} ${h / 2 - 70} L ${-w / 2 + 160} ${h / 2 - 70} L ${-w / 2 + 160} ${h / 2 - 125} L ${w / 2 - 6} ${h / 2 - 125} L ${w / 2 - 6} ${h / 2 - 6} Z`}
      fill={cityColor}
    />
    {/* Tiny lit windows outside */}
    <rect x={-w / 2 + 64} y={h / 2 - 126} width={9} height={12} fill="#FFD60A" opacity={0.75} />
    <rect x={-w / 2 + 82} y={h / 2 - 102} width={9} height={12} fill="#FFD60A" opacity={0.65} />
    <rect x={-w / 2 + 178} y={h / 2 - 108} width={9} height={12} fill="#60A5FA" opacity={0.65} />
    {/* Moon */}
    <circle cx={w / 2 - 48} cy={-h / 2 + 54} r={22} fill="#FEF3C7" opacity={0.85} />
    {/* Blind slats */}
    {Array.from({length: 8}).map((_, i) => (
      <line
        key={i}
        x1={-w / 2 + 6}
        y1={-h / 2 + 24 + i * 24}
        x2={w / 2 - 6}
        y2={-h / 2 + 24 + i * 24}
        stroke={frameColor}
        strokeWidth={6}
        opacity={0.72}
      />
    ))}
    {/* Window crossframe */}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="none" stroke={frameColor} strokeWidth={12} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="none" stroke={OUTLINE} strokeWidth={6} />
    <rect x={-w / 2 - 14} y={h / 2 - 6} width={w + 28} height={22} rx={6} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
  </g>
);

/** Wooden shipping crate stenciled for cargo/Lufthansa scenes. */
export const CargoCrate: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  color?: string;
}> = ({x, y, w = 170, h = 115, label = 'JFK', color = '#92400E'}) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={color} stroke={OUTLINE} strokeWidth={6} />
    <rect x={-w / 2 + 12} y={-h + 12} width={w - 24} height={h - 24} fill="none" stroke="#451A03" strokeWidth={5} />
    <line x1={-w / 2 + 12} y1={-h + 12} x2={w / 2 - 12} y2={-12} stroke="#451A03" strokeWidth={4} opacity={0.7} />
    <rect x={-46} y={-h / 2 - 16} width={92} height={32} rx={4} fill="#FDE68A" stroke={OUTLINE} strokeWidth={3} />
    <text
      x={0}
      y={-h / 2 + 8}
      textAnchor="middle"
      fill={OUTLINE}
      fontSize={20}
      fontWeight={900}
      fontFamily="Montserrat, sans-serif"
    >
      {label}
    </text>
  </g>
);

/** Hanging warehouse / corridor fluorescent tube light with downward glow cone. */
export const FluorescentLight: React.FC<{
  x: number;
  y: number;
  width?: number;
  coneHeight?: number;
  color?: string;
  opacity?: number;
}> = ({x, y, width = 220, coneHeight = 720, color = '#E0F2FE', opacity = 0.12}) => (
  <g transform={`translate(${x}, ${y})`}>
    <line x1={-width * 0.36} y1={-120} x2={-width * 0.36} y2={0} stroke="#475569" strokeWidth={4} />
    <line x1={width * 0.36} y1={-120} x2={width * 0.36} y2={0} stroke="#475569" strokeWidth={4} />
    <polygon
      points={`${-width / 2},16 ${width / 2},16 ${width * 1.65},${coneHeight} ${-width * 1.65},${coneHeight}`}
      fill={color}
      opacity={opacity}
    />
    <rect x={-width / 2 - 8} y={-6} width={width + 16} height={24} rx={8} fill="#334155" stroke={OUTLINE} strokeWidth={5} />
    <rect x={-width / 2 + 6} y={6} width={width - 12} height={10} rx={4} fill="#F8FAFC" />
  </g>
);

/** Detailed Lufthansa Cargo Terminal Building 261 facade. */
export const LufthansaTerminal: React.FC<{
  x: number;
  y: number;
  scale?: number;
  bayOpen?: boolean;
  frame?: number;
  showPoliceTape?: boolean;
}> = ({x, y, scale = 1, bayOpen = false, frame = 0, showPoliceTape = false}) => {
  const strobe = Math.floor(frame / 7) % 2 === 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Roofline & main building body */}
      <rect x={-280} y={-230} width={560} height={230} fill="#253247" stroke={OUTLINE} strokeWidth={7} />
      {/* Upper facade fascia */}
      <rect x={-292} y={-258} width={584} height={42} rx={6} fill="#1E3A8A" stroke={OUTLINE} strokeWidth={7} />
      {/* Glowing Lufthansa / Cargo sign */}
      <rect x={-215} y={-250} width={430} height={26} rx={4} fill="#FFD60A" stroke={OUTLINE} strokeWidth={3} />
      <text
        x={0}
        y={-229}
        textAnchor="middle"
        fill={OUTLINE}
        fontSize={20}
        fontWeight={900}
        letterSpacing={2}
        fontFamily="Montserrat, sans-serif"
      >
        LUFTHANSA CARGO · EDIF. 261
      </text>
      {/* Upper office windows */}
      {[-230, -145, -60, 25, 110, 195].map((wx, idx) => (
        <rect
          key={idx}
          x={wx}
          y={-198}
          width={52}
          height={34}
          rx={4}
          fill={idx % 2 === 0 ? '#FDE68A' : '#38BDF8'}
          opacity={idx % 3 === 0 ? 0.85 : 0.45}
          stroke={OUTLINE}
          strokeWidth={4}
        />
      ))}
      {/* Cargo loading bay doors */}
      {[-210, 0, 210].map((bx, idx) => {
        const isOpen = bayOpen && idx === 1;
        return (
          <g key={idx} transform={`translate(${bx}, 0)`}>
            <rect x={-72} y={-136} width={144} height={136} fill={isOpen ? '#05080F' : '#334155'} stroke={OUTLINE} strokeWidth={6} />
            {isOpen ? (
              <rect x={-72} y={-136} width={144} height={30} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
            ) : (
              [-108, -82, -56, -30].map((ly) => (
                <line key={ly} x1={-66} y1={ly} x2={66} y2={ly} stroke={OUTLINE} strokeWidth={3.5} />
              ))
            )}
            {/* Hazard stripe bumpers */}
            <rect x={-78} y={-12} width={156} height={12} fill="#FFD60A" stroke={OUTLINE} strokeWidth={3} />
          </g>
        );
      })}
      {/* Exterior warning beacon */}
      <circle
        cx={0}
        cy={-148}
        r={9}
        fill={bayOpen ? (strobe ? '#E63946' : '#3B82F6') : '#FFB703'}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <circle
        cx={0}
        cy={-148}
        r={28}
        fill={bayOpen ? (strobe ? '#E63946' : '#3B82F6') : '#FFB703'}
        opacity={0.28}
      />
      {showPoliceTape && (
        <g>
          <polygon points="-285,-42 285,-62 285,-40 -285,-20" fill="#FFD60A" stroke={OUTLINE} strokeWidth={4} />
          <text
            x={0}
            y={-36}
            textAnchor="middle"
            fill={OUTLINE}
            fontSize={18}
            fontWeight={900}
            letterSpacing={3}
            transform="rotate(-2, 0, -36)"
            fontFamily="Montserrat, sans-serif"
          >
            LÍNEA POLICIAL · NO PASAR · LÍNEA POLICIAL
          </text>
        </g>
      )}
    </g>
  );
};

/** Parked Boeing 747 cargo plane silhouette on airport tarmac. */
export const CargoJetSilhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Tail fin */}
    <path d="M -160 -20 L -215 -115 L -165 -115 L -95 -25 Z" fill="#1E3A8A" stroke={OUTLINE} strokeWidth={5} />
    <circle cx={-172} cy={-78} r={14} fill="#FFD60A" />
    {/* Fuselage */}
    <path
      d="M -165 -10 Q -150 -48 -80 -50 L 110 -46 Q 178 -42 195 -12 Q 182 8 120 8 L -140 6 Z"
      fill="#CBD5E1"
      stroke={OUTLINE}
      strokeWidth={5}
    />
    {/* Cheatline stripe */}
    <rect x={-138} y={-20} width={295} height={10} fill="#1E3A8A" />
    {/* Cockpit & cargo windows */}
    <polygon points="145,-34 176,-24 145,-20" fill="#0F172A" />
    {/* Wing + engines */}
    <polygon points="-30,-8 80,-8 12,18 -85,18" fill="#94A3B8" stroke={OUTLINE} strokeWidth={4} />
    <ellipse cx={-26} cy={18} rx={22} ry={10} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
    <ellipse cx={36} cy={14} rx={18} ry={9} fill="#334155" stroke={OUTLINE} strokeWidth={4} />
    {/* Landing gear */}
    <line x1={120} y1={8} x2={120} y2={30} stroke={OUTLINE} strokeWidth={5} />
    <circle cx={120} cy={30} r={7} fill="#0F1117" />
    <line x1={-20} y1={8} x2={-20} y2={30} stroke={OUTLINE} strokeWidth={5} />
    <circle cx={-20} cy={30} r={8} fill="#0F1117" />
  </g>
);

export const CitySkyline: React.FC<{
  yBase?: number;
  fill?: string;
  windowColor?: string;
  offsetX?: number;
}> = ({yBase = 1040, fill = '#0B1224', windowColor = '#FFB703', offsetX = 0}) => {
  const towers = [
    {x: -100, w: 120, h: 290},
    {x: 30, w: 105, h: 380},
    {x: 145, w: 125, h: 305},
    {x: 280, w: 92, h: 455},
    {x: 382, w: 138, h: 345},
    {x: 530, w: 108, h: 420},
    {x: 648, w: 132, h: 300},
    {x: 790, w: 98, h: 440},
    {x: 898, w: 135, h: 340},
    {x: 1040, w: 150, h: 285},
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
          {idx % 3 === 1 && (
            <line
              x1={t.x + t.w / 2}
              y1={yBase - t.h}
              x2={t.x + t.w / 2}
              y2={yBase - t.h - 46}
              stroke={OUTLINE}
              strokeWidth={4}
            />
          )}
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
                  opacity={0.78}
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
    {Array.from({length: 18}).map((_, idx) => (
      <line
        key={`v-${idx}`}
        x1={idx * 80 - 140}
        y1={-140}
        x2={idx * 80 - 140}
        y2={2060}
        stroke={color}
        strokeWidth={idx % 4 === 0 ? 3 : 1.5}
      />
    ))}
    {Array.from({length: 28}).map((_, idx) => (
      <line
        key={`h-${idx}`}
        x1={-140}
        y1={idx * 80 - 140}
        x2={1220}
        y2={idx * 80 - 140}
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
  showTower?: boolean;
  showTerminal?: boolean;
  showJet?: boolean;
  bayOpen?: boolean;
}> = ({
  yHorizon = 940,
  frame,
  lampColor = '#FFB703',
  showTower = true,
  showTerminal = true,
  showJet = true,
  bayOpen = false,
}) => {
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.2);
  const sweepAngle = Math.sin(frame * 0.04) * 28;
  return (
    <g>
      {/* Layer B: Airport perimeter architecture */}
      {showJet && <CargoJetSilhouette x={185} y={yHorizon - 28} scale={0.92} />}
      {showTerminal && (
        <LufthansaTerminal
          x={520}
          y={yHorizon + 4}
          scale={0.78}
          bayOpen={bayOpen}
          frame={frame}
        />
      )}
      {showTower && (
        <g transform={`translate(885, ${yHorizon - 330})`}>
          {/* Sweeping searchlight */}
          <g transform={`translate(45, 22) rotate(${sweepAngle})`}>
            <polygon points="0,0 -420,-340 -260,-390" fill="#FEF08A" opacity={0.11} />
          </g>
          <rect x={28} y={70} width={34} height={270} fill="#10172A" stroke={OUTLINE} strokeWidth={5} />
          <polygon points="0,70 90,70 112,20 -22,20" fill="#1C2541" stroke={OUTLINE} strokeWidth={5} />
          <rect x={4} y={32} width={82} height={24} rx={4} fill="#FFD60A" opacity={0.82} stroke={OUTLINE} strokeWidth={3} />
          <line x1={45} y1={20} x2={45} y2={-48} stroke={OUTLINE} strokeWidth={5} />
          <circle cx={45} cy={-50} r={9} fill="#E63946" opacity={0.55 + 0.45 * Math.sin(frame * 0.28)} />
          <circle cx={45} cy={-50} r={26} fill="#E63946" opacity={0.2 + 0.16 * Math.sin(frame * 0.28)} />
        </g>
      )}
      {/* Chain-link fence line along apron */}
      <line x1={-160} y1={yHorizon - 2} x2={1240} y2={yHorizon - 2} stroke="#475569" strokeWidth={5} />
      {/* Layer C: Perspective Tarmac & Runway */}
      <rect x={-180} y={yHorizon} width={1440} height={1180} fill="#141824" stroke={OUTLINE} strokeWidth={5} />
      {/* Wet asphalt taxiway stripe */}
      <polygon
        points={`405,${yHorizon} 675,${yHorizon} 1240,1960 -160,1960`}
        fill="#1E2433"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Side edge lines */}
      <line x1={415} y1={yHorizon} x2={-110} y2={1960} stroke="#E2E8F0" strokeWidth={6} opacity={0.45} />
      <line x1={665} y1={yHorizon} x2={1190} y2={1960} stroke="#E2E8F0" strokeWidth={6} opacity={0.45} />
      {/* Dashed yellow center line */}
      {Array.from({length: 7}).map((_, i) => {
        const shift = (frame * 0.055 + i * 0.16) % 1;
        const y = yHorizon + 35 + shift * shift * 940;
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
            opacity={0.78}
          />
        );
      })}
      {/* Sodium-vapor runway lamps with pools of light */}
      {Array.from({length: 5}).map((_, i) => {
        const t = (i + 1) / 5.2;
        const y = yHorizon + t * t * 680;
        const spread = 135 + t * 475;
        const r = 6 + t * 11;
        return (
          <g key={i}>
            <ellipse cx={540 - spread} cy={y + 6} rx={r * 3.4} ry={r * 1.1} fill={lampColor} opacity={0.14 * pulse} />
            <circle cx={540 - spread} cy={y} r={r * 2.2} fill={lampColor} opacity={0.16 * pulse} />
            <circle cx={540 - spread} cy={y} r={r} fill={lampColor} stroke={OUTLINE} strokeWidth={2.5} />
            <ellipse cx={540 + spread} cy={y + 6} rx={r * 3.4} ry={r * 1.1} fill={lampColor} opacity={0.14 * pulse} />
            <circle cx={540 + spread} cy={y} r={r * 2.2} fill={lampColor} opacity={0.16 * pulse} />
            <circle cx={540 + spread} cy={y} r={r} fill={lampColor} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        );
      })}
    </g>
  );
};

export const StreetLamp: React.FC<{x: number; y: number; h?: number; color?: string}> = ({
  x,
  y,
  h = 400,
  color = '#FDE68A',
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-9} y={-h} width={18} height={h} fill="#334155" stroke={OUTLINE} strokeWidth={5} />
    <path d={`M 0 ${-h} Q 42 ${-h - 24} 72 ${-h + 8}`} fill="none" stroke="#334155" strokeWidth={12} strokeLinecap="round" />
    <ellipse cx={72} cy={-h + 16} rx={22} ry={9} fill={color} stroke={OUTLINE} strokeWidth={4} />
    <polygon points={`56,${-h + 20} 88,${-h + 20} 210,12 -65,12`} fill={color} opacity={0.13} />
  </g>
);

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
    {glow && <circle cx={0} cy={0} r={radius + 42} fill="#FFD60A" opacity={0.16} />}
    <circle cx={0} cy={0} r={radius + 14} fill="#1E293B" stroke={OUTLINE} strokeWidth={9} />
    <circle cx={0} cy={0} r={radius} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={7} />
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
    <g transform={`rotate(${hourAngle})`}>
      <line x1={0} y1={14} x2={0} y2={-radius * 0.52} stroke={OUTLINE} strokeWidth={14} strokeLinecap="round" />
    </g>
    <g transform={`rotate(${minuteAngle})`}>
      <line x1={0} y1={18} x2={0} y2={-radius * 0.74} stroke={accent} strokeWidth={10} strokeLinecap="round" />
    </g>
    <circle cx={0} cy={0} r={14} fill={accent} stroke={OUTLINE} strokeWidth={5} />
    {label && (
      <g transform={`translate(0, ${radius + 52})`}>
        <rect x={-114} y={-28} width={228} height={54} rx={14} fill={OUTLINE} stroke="#334155" strokeWidth={3} />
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
        <path
          d="M -115 95 L -82 -20 Q 0 -46 82 -20 L 115 95 Q 118 125 82 125 L -82 125 Q -118 125 -115 95 Z"
          fill="#1F2937"
          stroke={OUTLINE}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path d="M -85 88 L -64 -2 Q -20 -18 22 -14" fill="none" stroke="#475569" strokeWidth={6} strokeLinecap="round" />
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
      const baseX = ((seed * 3) % 1020) + 30;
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
