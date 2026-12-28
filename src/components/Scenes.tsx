import React from 'react';
import {interpolate, spring} from 'remotion';
import type {CameraMood, SceneType} from '../types';
import {
  AirportRunway,
  AmbientDust,
  AnalogClock,
  BlueprintGrid,
  BrickWallLayer,
  CargoCrate,
  CargoJetSilhouette,
  CashBundle,
  CitySkyline,
  ConcreteWallLayer,
  FluorescentLight,
  FlyingBills,
  LufthansaTerminal,
  NoirBackdrop,
  OUTLINE,
  PerspectiveFloor,
  RotaryPhone,
  SpeedLines,
  SpotlightCone,
  StreetLamp,
  VenetianWindow,
} from './CartoonBackgrounds';
import {CartoonCharacter} from './CartoonCharacter';

export interface SceneRendererProps {
  sceneType: SceneType;
  frame: number;
  fps: number;
  durationInFrames: number;
}

export function getSceneCameraMood(sceneType: SceneType): CameraMood {
  switch (sceneType) {
    case 'airport_clock':
    case 'vault_doors':
    case 'cash_stacks':
    case 'morning_alarm':
    case 'domino_fall':
      return 'impact';
    case 'phone_call':
    case 'inside_man':
    case 'cargo_truck':
    case 'masked_breach':
    case 'guards_tied':
    case 'silent_escape':
    case 'luxury_cars':
    case 'reckless_spending':
      return 'tension';
    case 'loop_bridge':
      return 'loop';
    default:
      return 'noir';
  }
}

const SvgCanvas: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg
    viewBox="0 0 1080 1920"
    width={1080}
    height={1920}
    style={{position: 'absolute', inset: 0, display: 'block'}}
  >
    {children}
  </svg>
);

const ComicStamp: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  rotation?: number;
  scale?: number;
}> = ({x, y, text, color = '#E63946', rotation = -8, scale = 1}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <rect
      x={-228}
      y={-42}
      width={456}
      height={84}
      rx={12}
      fill="rgba(11, 19, 43, 0.88)"
      stroke={color}
      strokeWidth={9}
    />
    <text
      x={0}
      y={14}
      textAnchor="middle"
      fill={color}
      fontSize={40}
      fontWeight={900}
      letterSpacing={2.5}
      fontFamily="Montserrat, sans-serif"
    >
      {text}
    </text>
  </g>
);

const CargoVan: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  color?: string;
  showHeadlights?: boolean;
}> = ({x, y, scale = 1, frame, color = '#181C26', showHeadlights = true}) => {
  const bounce = Math.sin(frame * 0.65) * 3;
  return (
    <g transform={`translate(${x}, ${y + bounce}) scale(${scale})`}>
      {showHeadlights && (
        <polygon points="210,12 640,-75 640,125 210,62" fill="#FDE68A" opacity={0.28} />
      )}
      <path
        d="M -210 68 L -210 -78 Q -210 -106 -180 -106 L 88 -106 L 165 -36 L 208 -20 Q 222 -12 222 10 L 222 68 Z"
        fill={color}
        stroke={OUTLINE}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <rect x={-196} y={6} width={402} height={14} fill="#334155" opacity={0.75} />
      <rect x={-190} y={-88} width={240} height={82} rx={6} fill="#111827" stroke={OUTLINE} strokeWidth={4} />
      <polygon points="78,-90 144,-32 78,-32" fill="#60A5FA" opacity={0.8} stroke={OUTLINE} strokeWidth={5} />
      <rect x={208} y={14} width={16} height={24} rx={4} fill="#FEF08A" stroke={OUTLINE} strokeWidth={3} />
      <rect x={-218} y={18} width={12} height={28} rx={3} fill="#E63946" stroke={OUTLINE} strokeWidth={3} />
      {[-124, 128].map((wx, idx) => (
        <g key={idx} transform={`translate(${wx}, 70) rotate(${frame * 12})`}>
          <circle cx={0} cy={0} r={44} fill="#0F1117" stroke="#000" strokeWidth={4} />
          <circle cx={0} cy={0} r={22} fill="#94A3B8" stroke={OUTLINE} strokeWidth={4} />
          <line x1={-16} y1={0} x2={16} y2={0} stroke={OUTLINE} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

const PoliceCar: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  flipX?: boolean;
}> = ({x, y, scale = 1, frame, flipX = false}) => {
  const strobe = Math.floor(frame / 5) % 2 === 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={46} rx={165} ry={16} fill="#000" opacity={0.45} />
      <path
        d="M -150 38 L -145 -8 L -85 -14 L -48 -58 L 58 -58 L 96 -14 L 152 -6 L 156 38 Z"
        fill="#F8FAFC"
        stroke={OUTLINE}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <rect x={-145} y={-8} width={295} height={18} fill="#1E3A8A" />
      <polygon points="-40,-48 50,-48 82,-14 -72,-14" fill="#93C5FD" stroke={OUTLINE} strokeWidth={4} />
      {/* Roof light bar */}
      <rect x={-26} y={-74} width={24} height={16} rx={4} fill={strobe ? '#E63946' : '#7F1D1D'} stroke={OUTLINE} strokeWidth={3} />
      <rect x={2} y={-74} width={24} height={16} rx={4} fill={strobe ? '#1E3A8A' : '#3B82F6'} stroke={OUTLINE} strokeWidth={3} />
      <circle cx={-14} cy={-66} r={54} fill="#E63946" opacity={strobe ? 0.34 : 0.05} />
      <circle cx={14} cy={-66} r={54} fill="#3B82F6" opacity={strobe ? 0.05 : 0.34} />
      <circle cx={-92} cy={38} r={28} fill="#0F1117" stroke={OUTLINE} strokeWidth={4} />
      <circle cx={-92} cy={38} r={12} fill="#CBD5E1" />
      <circle cx={92} cy={38} r={28} fill="#0F1117" stroke={OUTLINE} strokeWidth={4} />
      <circle cx={92} cy={38} r={12} fill="#CBD5E1" />
    </g>
  );
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  sceneType,
  frame,
  fps,
  durationInFrames,
}) => {
  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = Math.min(1, Math.max(0, frame / safeDur));

  switch (sceneType) {
    /* 1. HOOK: Full JFK Terminal + Lufthansa Building 261 + 747 Jet + Runway + 04:00 AM Clock (matches loop_bridge!) */
    case 'airport_clock': {
      const stampSpring = spring({frame: Math.max(0, frame - 10), fps, config: {damping: 10, stiffness: 220}});
      const minAngle = interpolate(progress, [0, 1], [-18, 0]);
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-airport-clock"
            topColor="#050A1B"
            midColor="#112147"
            bottomColor="#1E2942"
            glowX={540}
            glowY={580}
            glowColor="#FFB703"
            glowRadius={460}
            showStars
            showClouds
            cloudOffset={-progress * 35}
          />
          <CitySkyline yBase={920} fill="#091022" windowColor="#FFB703" />
          <AirportRunway yHorizon={940} frame={frame} showTerminal showTower showJet />
          <SpotlightCone cx={540} topY={110} bottomWidth={780} bottomY={1220} color="#FFD60A" opacity={0.11} />
          <FlyingBills frame={frame} count={14} speed={1.15} opacity={0.82} />
          <AnalogClock
            x={540}
            y={565}
            radius={178}
            hourAngle={120}
            minuteAngle={minAngle}
            accent="#E63946"
            label="04:00 AM"
          />
          <g opacity={Math.min(1, stampSpring)}>
            <ComicStamp
              x={540}
              y={985}
              text="$6,000,000 ROBADOS"
              color="#E63946"
              rotation={-4}
              scale={0.72 + 0.28 * stampSpring}
            />
          </g>
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }

    /* 2. HOOK: Dim 1978 Apartment/Office Desk at 03:00 AM with Window overlooking JFK + Ringing Rotary Phone */
    case 'phone_call': {
      const ringOn = frame % 24 < 15;
      const shake = ringOn ? Math.sin(frame * 1.9) * 8 : 0;
      return (
        <SvgCanvas>
          <BrickWallLayer yStart={0} height={910} baseColor="#1C1926" mortarColor="#100D17" accentColor="#292338" />
          <VenetianWindow x={235} y={475} w={250} h={340} showShaft />
          {/* Framed JFK wall map */}
          <g transform="translate(815, 455)">
            <rect x={-145} y={-110} width={290} height={220} rx={8} fill="#1E293B" stroke={OUTLINE} strokeWidth={8} />
            <rect x={-125} y={-90} width={250} height={180} fill="#0F2A44" />
            <path d="M -95 45 L -30 -20 L 45 10 L 95 -50" fill="none" stroke="#FFD60A" strokeWidth={5} strokeDasharray="10 8" />
            <circle cx={95} cy={-50} r={10} fill="#E63946" />
          </g>
          {/* Hanging ceiling bulb */}
          <line x1={540} y1={-40} x2={540} y2={240} stroke="#0F1117" strokeWidth={6} />
          <polygon points="480,275 600,275 568,238 512,238" fill="#334155" stroke={OUTLINE} strokeWidth={5} />
          <SpotlightCone cx={540} topY={275} bottomWidth={760} bottomY={1200} color="#FDE68A" opacity={0.14} />
          {/* Wall clock showing 03:00 AM */}
          <AnalogClock x={540} y={445} radius={112} hourAngle={90} minuteAngle={0} accent="#FFD60A" glow={false} />
          {/* Perspective wooden desk foreground */}
          <polygon points="-140,910 1220,910 1280,1480 -200,1480" fill="#3B2318" stroke={OUTLINE} strokeWidth={8} />
          <rect x={-140} y={1020} width={1360} height={580} fill="#26150E" stroke={OUTLINE} strokeWidth={7} />
          {/* Desk props: folder, mug, notepad */}
          <rect x={95} y={845} width={190} height={95} rx={6} fill="#D97706" stroke={OUTLINE} strokeWidth={6} transform="rotate(-6, 190, 892)" />
          <rect x={800} y={838} width={140} height={82} rx={4} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={5} transform="rotate(5, 870, 879)" />
          <rect x={830} y={760} width={58} height={68} rx={6} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={5} />
          <RotaryPhone x={540} y={770} scale={1.34} shake={shake} ringFrame={frame} />
          <ComicStamp x={540} y={1045} text="LLAMADA · 03:00 AM" color="#FFD60A" rotation={2} scale={0.9} />
          <AmbientDust frame={frame} color="#FCA5A5" />
        </SvgCanvas>
      );
    }

    /* 3. LUFTHANSA BUILDING 261 + ARRIVING 747 + BLUEPRINT OVERLAY */
    case 'vault_blueprint': {
      const routeDash = -frame * 6;
      const pulseR = 24 + Math.sin(frame * 0.25) * 9;
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-bp"
            topColor="#061D3A"
            midColor="#0A2B54"
            bottomColor="#07182E"
            glowX={540}
            glowY={420}
            glowColor="#38BDF8"
            glowRadius={460}
            showStars
            showClouds
          />
          <BlueprintGrid opacity={0.22} color="#60A5FA" />
          {/* Literal Building 261 terminal + 747 jet in upper band */}
          <CargoJetSilhouette x={170 + progress * 90} y={405} scale={0.82} />
          <LufthansaTerminal x={590} y={535} scale={0.86} frame={frame} />
          {/* Perspective tarmac under terminal */}
          <PerspectiveFloor yHorizon={535} baseColor="#0B223D" tileAltColor="#123157" lineColor="#38BDF8" vanishY={300} />
          {/* Illuminated blueprint overlay map anchored on tarmac */}
          <g transform="translate(540, 825)">
            <rect x={-410} y={-230} width={820} height={460} rx={16} fill="rgba(7, 25, 52, 0.86)" stroke="#93C5FD" strokeWidth={8} />
            <BlueprintGrid opacity={0.14} color="#BAE6FD" />
            <line x1={-130} y1={-230} x2={-130} y2={65} stroke="#60A5FA" strokeWidth={6} />
            <line x1={90} y1={-65} x2={410} y2={-65} stroke="#60A5FA" strokeWidth={6} />
            <line x1={-410} y1={95} x2={-65} y2={95} stroke="#60A5FA" strokeWidth={6} />
            {/* Vault room */}
            <rect x={145} y={-195} width={220} height={110} rx={10} fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" strokeWidth={7} />
            <text x={255} y={-130} textAnchor="middle" fill="#6EE7B7" fontSize={34} fontWeight={900} fontFamily="Montserrat, sans-serif">
              BÓVEDA
            </text>
            {/* Cargo crates legend */}
            <CargoCrate x={-285} y={-40} w={92} h={64} label="DM" color="#1E3A8A" />
            <CargoCrate x={-285} y={40} w={92} h={64} label="USD" color="#047857" />
            <path
              d="M -335 170 L -150 170 L -150 30 L 65 30 L 65 -140 L 145 -140"
              fill="none"
              stroke="#FFD60A"
              strokeWidth={10}
              strokeDasharray="24 16"
              strokeDashoffset={routeDash}
              strokeLinecap="round"
            />
            <circle cx={255} cy={-140} r={pulseR} fill="none" stroke="#E63946" strokeWidth={6} />
            <circle cx={255} cy={-140} r={8} fill="#E63946" />
            <text x={0} y={195} textAnchor="middle" fill="#BAE6FD" fontSize={30} fontWeight={800} letterSpacing={3} fontFamily="Montserrat, sans-serif">
              PLANO · EDIFICIO 261 · JFK 1978
            </text>
          </g>
        </SvgCanvas>
      );
    }

    /* 4. 1978 QUEENS BAR INTERIOR (ROBERT'S LOUNGE): Brick, Bottles, Neon Sign, Booth, Blueprint Table */
    case 'crew_planning': {
      const lampSwing = Math.sin(frame * 0.08) * 6;
      return (
        <SvgCanvas>
          <BrickWallLayer yStart={0} height={860} baseColor="#26191D" mortarColor="#140D0F" accentColor="#3B252B" />
          {/* Wooden wainscoting lower wall */}
          <rect x={-140} y={640} width={1360} height={240} fill="#3F271B" stroke={OUTLINE} strokeWidth={7} />
          {/* Back bar shelf with bottles */}
          <g transform="translate(540, 505)">
            <rect x={-440} y={-95} width={880} height={210} rx={10} fill="#1E130E" stroke={OUTLINE} strokeWidth={7} />
            <rect x={-425} y={-10} width={850} height={14} fill="#5C3A21" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-425} y={85} width={850} height={14} fill="#5C3A21" stroke={OUTLINE} strokeWidth={4} />
            {[-360, -295, -225, -155, -80, 75, 145, 215, 285, 355].map((bx, i) => (
              <g key={i} transform={`translate(${bx}, ${i % 2 === 0 ? -12 : 82})`}>
                <rect x={-14} y={-62} width={28} height={60} rx={6} fill={['#10B981', '#D97706', '#E63946', '#3B82F6'][i % 4]} stroke={OUTLINE} strokeWidth={4} />
                <rect x={-6} y={-80} width={12} height={20} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={3} />
              </g>
            ))}
          </g>
          {/* Neon Queens bar sign */}
          <g transform="translate(540, 325)">
            <rect x={-175} y={-44} width={350} height={88} rx={14} fill="#111827" stroke="#E63946" strokeWidth={7} />
            <text x={0} y={14} textAnchor="middle" fill="#FFD60A" fontSize={36} fontWeight={900} letterSpacing={3} fontFamily="Montserrat, sans-serif">
              QUEENS BAR
            </text>
          </g>
          <PerspectiveFloor yHorizon={850} baseColor="#1C1411" tileAltColor="#291D18" lineColor="#0F1117" />
          {/* Swinging bar lamp */}
          <g transform={`translate(540, 185) rotate(${lampSwing})`}>
            <line x1={0} y1={-120} x2={0} y2={85} stroke="#475569" strokeWidth={6} />
            <polygon points="-58,125 58,125 26,82 -26,82" fill="#334155" stroke={OUTLINE} strokeWidth={6} />
            <polygon points="-55,125 55,125 430,960 -430,960" fill="#FDE68A" opacity={0.13} />
          </g>
          {/* Characters behind booth table */}
          <CartoonCharacter
            x={315}
            y={745}
            scale={1.48}
            variant="burke"
            pose="pointing"
            expression="smirk"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={755}
            y={755}
            scale={1.46}
            flipX
            variant="desimone"
            pose="standing"
            expression="focused"
            frame={frame}
            fps={fps}
            blinkOffset={35}
          />
          {/* Planning table with blueprint & whiskey glasses */}
          <rect x={60} y={880} width={960} height={210} rx={14} fill="#4B2E1E" stroke={OUTLINE} strokeWidth={8} />
          <polygon points="270,880 810,880 875,970 205,970" fill="#1D4ED8" stroke={OUTLINE} strokeWidth={6} />
          <line x1={295} y1={920} x2={785} y2={920} stroke="#93C5FD" strokeWidth={4} strokeDasharray="14 10" />
          <rect x={125} y={838} width={36} height={46} rx={4} fill="#FDE68A" opacity={0.85} stroke={OUTLINE} strokeWidth={4} />
          <rect x={905} y={838} width={36} height={46} rx={4} fill="#FDE68A" opacity={0.85} stroke={OUTLINE} strokeWidth={4} />
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }

    /* 5. LUFTHANSA LOCKER / CARGO OFFICE HALLWAY WITH INSIDE MAN & KEYCARD */
    case 'inside_man': {
      const dialRot = frame * 3.2;
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={880} panelColor="#1E293B" seamColor="#0F172A" />
          <FluorescentLight x={310} y={240} width={220} coneHeight={740} />
          <FluorescentLight x={770} y={240} width={220} coneHeight={740} />
          {/* Metal employee lockers on left */}
          <g transform="translate(80, 445)">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 92}, 0)`}>
                <rect x={0} y={0} width={88} height={440} rx={6} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
                {[36, 56, 76].map((ly) => (
                  <line key={ly} x1={18} y1={ly} x2={70} y2={ly} stroke={OUTLINE} strokeWidth={4} />
                ))}
                <circle cx={72} cy={220} r={6} fill="#FFD60A" stroke={OUTLINE} strokeWidth={3} />
              </g>
            ))}
          </g>
          {/* Interior glass window looking out into cargo hangar */}
          <g transform="translate(765, 520)">
            <rect x={-230} y={-150} width={460} height={300} rx={8} fill="#0F172A" stroke={OUTLINE} strokeWidth={9} />
            <CargoCrate x={-120} y={135} w={110} h={82} label="JFK" />
            <CargoCrate x={20} y={135} w={120} h={102} label="261" color="#1E3A8A" />
            <CargoCrate x={150} y={135} w={100} h={70} label="DM" color="#047857" />
            {/* Steel vault dial overlay reflection */}
            <g transform={`translate(0, 0) rotate(${dialRot})`} opacity={0.35}>
              <circle cx={0} cy={0} r={105} fill="none" stroke="#10B981" strokeWidth={12} strokeDasharray="24 18" />
            </g>
          </g>
          <PerspectiveFloor yHorizon={880} baseColor="#1A2433" tileAltColor="#243247" />
          <CartoonCharacter
            x={390}
            y={805}
            scale={1.58}
            variant="insider"
            pose="standing"
            expression="nervous"
            frame={frame}
            fps={fps}
          />
          {/* Floating keycard & vault combination */}
          <g transform={`translate(760, ${675 + Math.sin(frame * 0.14) * 14}) rotate(-5)`}>
            <rect x={-150} y={-95} width={300} height={190} rx={18} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={8} />
            <rect x={-150} y={-55} width={300} height={42} fill="#10B981" stroke={OUTLINE} strokeWidth={4} />
            <text x={0} y={24} textAnchor="middle" fill={OUTLINE} fontSize={44} fontWeight={900} fontFamily="Montserrat, sans-serif">
              48-19-78
            </text>
            <text x={0} y={66} textAnchor="middle" fill="#E63946" fontSize={26} fontWeight={800} fontFamily="Montserrat, sans-serif">
              CLAVE BÓVEDA
            </text>
          </g>
          <AmbientDust frame={frame} color="#6EE7B7" />
        </SvgCanvas>
      );
    }

    /* 6. BLACK CARGO VAN CROSSING JFK APRON TOWARD BUILDING 261 */
    case 'cargo_truck': {
      const vanX = interpolate(progress, [0, 1], [-160, 465]);
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-van"
            topColor="#050814"
            midColor="#101B38"
            bottomColor="#1A243D"
            glowX={820}
            glowY={420}
            glowColor="#FFB703"
            glowRadius={360}
            showStars
            showClouds
            cloudOffset={-progress * 45}
          />
          <CitySkyline yBase={890} fill="#080E1E" windowColor="#FFB703" offsetX={-progress * 65} />
          <CargoJetSilhouette x={150} y={760} scale={0.95} />
          <LufthansaTerminal x={795} y={885} scale={0.94} bayOpen frame={frame} />
          <PerspectiveFloor yHorizon={885} baseColor="#141824" tileAltColor="#1E2536" lineColor="#0F1117" />
          {/* Tarmac lane dashes */}
          {[80, 320, 560, 800].map((lx, idx) => (
            <rect key={idx} x={lx - progress * 60} y={1020} width={115} height={14} rx={5} fill="#FFD60A" opacity={0.75} />
          ))}
          <StreetLamp x={105} y={905} h={355} />
          <StreetLamp x={990} y={905} h={355} />
          <CargoVan x={vanX} y={885} scale={1.18} frame={frame} />
          <AmbientDust frame={frame} color="#E2E8F0" />
        </SvgCanvas>
      );
    }

    /* 7. MASKED CREW BREACHING OPEN LOADING BAY WITH RACKS & CRATES */
    case 'masked_breach': {
      const sweep = Math.sin(frame * 0.08) * 140;
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={920} panelColor="#1F2937" seamColor="#0F172A" />
          {/* Overhead cargo bay shutter door frame */}
          <rect x={230} y={325} width={620} height={600} fill="#050811" stroke={OUTLINE} strokeWidth={10} />
          <rect x={230} y={325} width={620} height={190} fill="#334155" stroke={OUTLINE} strokeWidth={8} />
          {[365, 410, 455, 500].map((ly) => (
            <line key={ly} x1={240} y1={ly} x2={840} y2={ly} stroke={OUTLINE} strokeWidth={4} />
          ))}
          {/* Green EXIT sign */}
          <g transform="translate(540, 272)">
            <rect x={-72} y={-24} width={144} height={48} rx={6} fill="#065F46" stroke={OUTLINE} strokeWidth={5} />
            <text x={0} y={10} textAnchor="middle" fill="#D1FAE5" fontSize={26} fontWeight={900} fontFamily="Montserrat, sans-serif">
              CARGA 261
            </text>
          </g>
          {/* Steel warehouse shelves flanking bay */}
          <CargoCrate x={115} y={920} w={160} h={120} label="JFK" />
          <CargoCrate x={115} y={800} w={140} h={105} label="FR" color="#1E3A8A" />
          <CargoCrate x={965} y={920} w={160} h={120} label="261" color="#1E3A8A" />
          <CargoCrate x={965} y={800} w={140} h={105} label="USD" color="#047857" />
          {/* Night sky & van visible behind open door */}
          <rect x={244} y={515} width={592} height={405} fill="#0A152C" />
          <CargoVan x={520} y={825} scale={0.62} frame={frame} showHeadlights={false} />
          <PerspectiveFloor yHorizon={920} baseColor="#111827" tileAltColor="#1E293B" />
          <SpotlightCone cx={540 + sweep} topY={120} bottomWidth={520} bottomY={1200} color="#E63946" opacity={0.14} />
          <CartoonCharacter
            x={365 + progress * 48}
            y={825}
            scale={1.48}
            variant="masked"
            pose="sneaking"
            expression="focused"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={705 - progress * 28}
            y={835}
            scale={1.42}
            flipX
            variant="masked"
            pose="sneaking"
            expression="focused"
            frame={frame + 12}
            fps={fps}
          />
        </SvgCanvas>
      );
    }

    /* 8. REINFORCED BANK VAULT CHAMBER — SPINNING LOCK WHEEL & KEYPAD */
    case 'vault_doors': {
      const wheelRot = interpolate(progress, [0, 0.72], [0, 300], {extrapolateRight: 'clamp'});
      const openFactor = spring({
        frame: Math.max(0, frame - Math.round(durationInFrames * 0.42)),
        fps,
        config: {damping: 14, stiffness: 110},
      });
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={955} panelColor="#162033" seamColor="#0B111E" />
          <FluorescentLight x={540} y={240} width={340} coneHeight={820} color="#10B981" opacity={0.14} />
          {/* Steel conduit pipes on left & right walls */}
          <rect x={60} y={140} width={22} height={820} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
          <rect x={1000} y={140} width={22} height={820} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
          {/* Electronic keypad next to vault */}
          <g transform="translate(880, 625)">
            <rect x={-52} y={-80} width={104} height={160} rx={12} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
            <rect x={-36} y={-62} width={72} height={32} rx={4} fill={openFactor > 0.1 ? '#10B981' : '#E63946'} stroke={OUTLINE} strokeWidth={3} />
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={-32 + c * 24} y={-16 + r * 24} width={16} height={16} rx={3} fill="#CBD5E1" stroke={OUTLINE} strokeWidth={2} />
              ))
            )}
          </g>
          <PerspectiveFloor yHorizon={955} baseColor="#0E1726" tileAltColor="#18253B" />
          {/* Glowing emerald vault mouth */}
          <circle cx={520} cy={675} r={260 + openFactor * 70} fill="#10B981" opacity={0.22 + openFactor * 0.34} />
          <circle cx={520} cy={675} r={240} fill="#047857" stroke={OUTLINE} strokeWidth={12} />
          <CargoCrate x={445} y={845} w={135} h={92} label="DM" color="#78350F" />
          <CashBundle x={465} y={725} scale={1.18} />
          <CashBundle x={590} y={730} scale={1.16} />
          <CashBundle x={525} y={660} scale={1.2} />
          {/* Swinging heavy door */}
          <g transform={`translate(${520 - openFactor * 175}, 675) scale(${1 - openFactor * 0.48}, 1)`}>
            <circle cx={0} cy={0} r={240} fill="#64748B" stroke={OUTLINE} strokeWidth={10} />
            <circle cx={0} cy={0} r={198} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
            <g transform={`rotate(${wheelRot})`}>
              <circle cx={0} cy={0} r={100} fill="none" stroke="#CBD5E1" strokeWidth={18} />
              {[0, 60, 120].map((ang) => (
                <line
                  key={ang}
                  x1={0}
                  y1={-100}
                  x2={0}
                  y2={100}
                  stroke="#CBD5E1"
                  strokeWidth={14}
                  transform={`rotate(${ang})`}
                />
              ))}
              <circle cx={0} cy={0} r={28} fill="#FFD60A" stroke={OUTLINE} strokeWidth={6} />
            </g>
          </g>
          <ComicStamp x={540} y={1025} text="0 DISPAROS" color="#10B981" rotation={-3} scale={0.95} />
        </SvgCanvas>
      );
    }

    /* 9. LUFTHANSA BREAKROOM / STORAGE CORRIDOR — TIED GUARDS + SHELVES + OVERTURNED CHAIR */
    case 'guards_tied': {
      const beatX = (frame * 11) % 1080;
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={770} panelColor="#1F2937" seamColor="#0F172A" />
          <FluorescentLight x={540} y={220} width={300} coneHeight={740} />
          {/* Steel storage shelving racks */}
          <g transform="translate(80, 390)">
            <rect x={0} y={0} width={220} height={380} fill="none" stroke="#475569" strokeWidth={10} />
            <line x1={0} y1={130} x2={220} y2={130} stroke="#475569" strokeWidth={9} />
            <line x1={0} y1={260} x2={220} y2={260} stroke="#475569" strokeWidth={9} />
            <CargoCrate x={110} y={128} w={150} h={82} label="JFK" />
            <CargoCrate x={110} y={258} w={140} h={86} label="261" color="#1E3A8A" />
          </g>
          <g transform="translate(780, 390)">
            <rect x={0} y={0} width={220} height={380} fill="none" stroke="#475569" strokeWidth={10} />
            <line x1={0} y1={130} x2={220} y2={130} stroke="#475569" strokeWidth={9} />
            <line x1={0} y1={260} x2={220} y2={260} stroke="#475569" strokeWidth={9} />
            <CargoCrate x={110} y={128} w={150} h={82} label="CAR" color="#047857" />
            <CargoCrate x={110} y={258} w={140} h={86} label="BOX" />
          </g>
          {/* Red hallway security door */}
          <rect x={445} y={405} width={190} height={365} fill="#334155" stroke={OUTLINE} strokeWidth={8} />
          <rect x={485} y={455} width={110} height={70} rx={4} fill="#0F172A" stroke={OUTLINE} strokeWidth={4} />
          {/* Pulsing ECG heartbeat wave overhead */}
          <path
            d="M 0 385 L 220 385 L 255 325 L 290 455 L 330 275 L 365 470 L 405 385 L 620 385 L 655 335 L 690 445 L 725 285 L 765 460 L 800 385 L 1080 385"
            fill="none"
            stroke="#E63946"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.78}
          />
          <circle cx={beatX} cy={385} r={14} fill="#FFD60A" opacity={0.85} />
          <PerspectiveFloor yHorizon={770} baseColor="#1A2230" tileAltColor="#243044" />
          {/* Overturned stool/coffee cup */}
          <rect x={165} y={960} width={52} height={24} rx={4} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={4} transform="rotate(-18, 191, 972)" />
          <CartoonCharacter
            x={380}
            y={875}
            scale={1.34}
            rotation={-8}
            variant="guard"
            pose="tied"
            expression="shocked"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={710}
            y={890}
            scale={1.28}
            rotation={10}
            flipX
            variant="guard"
            pose="tied"
            expression="nervous"
            frame={frame + 16}
            fps={fps}
          />
        </SvgCanvas>
      );
    }

    /* 10. INSIDE VAULT: STACKED CASH PALLETS & SHIPPING CRATES */
    case 'cash_stacks': {
      const pop = spring({frame, fps, config: {damping: 11, stiffness: 180}});
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={920} panelColor="#063022" seamColor="#041F16" />
          <FluorescentLight x={540} y={230} width={360} coneHeight={820} color="#FEF08A" opacity={0.14} />
          {/* Open steel vault arch in background */}
          <circle cx={540} cy={650} r={280} fill="#047857" opacity={0.45} stroke={OUTLINE} strokeWidth={12} />
          {/* Wooden cargo crates stacked around sides */}
          <CargoCrate x={125} y={920} w={175} h={125} label="FR→JFK" color="#78350F" />
          <CargoCrate x={125} y={795} w={155} h={105} label="DM" color="#92400E" />
          <CargoCrate x={955} y={920} w={175} h={125} label="USD" color="#78350F" />
          <CargoCrate x={955} y={795} w={155} h={105} label="261" color="#1E3A8A" />
          <PerspectiveFloor yHorizon={920} baseColor="#05261B" tileAltColor="#093B2A" />
          <FlyingBills frame={frame} count={16} speed={1.15} />
          {/* Wooden pallet beneath cash pyramid */}
          <rect x={210} y={965} width={660} height={36} rx={6} fill="#78350F" stroke={OUTLINE} strokeWidth={6} />
          <g transform={`translate(540, 815) scale(${0.86 + 0.14 * pop})`}>
            {[-230, -110, 10, 130, 250].map((cx, i) => (
              <CashBundle key={`b1-${i}`} x={cx} y={130} scale={1.26} rotation={i % 2 ? 2 : -2} />
            ))}
            {[-170, -50, 70, 190].map((cx, i) => (
              <CashBundle key={`b2-${i}`} x={cx} y={45} scale={1.23} rotation={i % 2 ? -2 : 2} />
            ))}
            {[-110, 10, 130].map((cx, i) => (
              <CashBundle key={`b3-${i}`} x={cx} y={-40} scale={1.2} />
            ))}
            {[-50, 70].map((cx, i) => (
              <CashBundle key={`b4-${i}`} x={cx} y={-125} scale={1.18} />
            ))}
            <CashBundle x={10} y={-210} scale={1.2} rotation={-3} />
          </g>
          <ComicStamp x={540} y={405} text="$6,000,000" color="#FFD60A" rotation={2} scale={1.06} />
        </SvgCanvas>
      );
    }

    /* 11. SILENT ESCAPE ON VAN WYCK EXPRESSWAY (HIGHWAY GANTRY, SKYLINE, GUARDRAIL, 64 MIN CLOCK) */
    case 'silent_escape': {
      const roadX = -frame * 14;
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-escape"
            topColor="#050814"
            midColor="#111C38"
            bottomColor="#1E293B"
            showStars
            showClouds
            cloudOffset={-progress * 70}
          />
          <CitySkyline yBase={845} fill="#091124" windowColor="#FFB703" offsetX={-progress * 110} />
          {/* Steel overhead highway gantry sign */}
          <g transform={`translate(${760 - progress * 140}, 490)`}>
            <rect x={-160} y={-105} width={320} height={110} rx={12} fill="#065F46" stroke="#F8FAFC" strokeWidth={8} />
            <text x={0} y={-52} textAnchor="middle" fill="#FFFFFF" fontSize={32} fontWeight={900} fontFamily="Montserrat, sans-serif">
              JFK SALIDA →
            </text>
            <text x={0} y={-14} textAnchor="middle" fill="#FDE047" fontSize={24} fontWeight={800} fontFamily="Montserrat, sans-serif">
              VAN WYCK EXPY
            </text>
            <rect x={-14} y={5} width={28} height={355} fill="#475569" stroke={OUTLINE} strokeWidth={5} />
          </g>
          <SpeedLines frame={frame} color="rgba(253, 224, 71, 0.25)" count={14} />
          {/* Guardrail */}
          <rect x={-140} y={815} width={1360} height={24} fill="#94A3B8" stroke={OUTLINE} strokeWidth={5} />
          {/* Highway tarmac */}
          <rect x={-140} y={845} width={1360} height={1100} fill="#141926" stroke={OUTLINE} strokeWidth={7} />
          {Array.from({length: 10}).map((_, i) => (
            <rect
              key={i}
              x={((roadX + i * 190) % 1900) - 180}
              y={960}
              width={110}
              height={16}
              rx={6}
              fill="#FFD60A"
            />
          ))}
          <AnalogClock
            x={290}
            y={485}
            radius={116}
            hourAngle={115}
            minuteAngle={progress * 360}
            accent="#FFD60A"
            label="64 MIN"
          />
          <CargoVan x={505 + Math.sin(frame * 0.2) * 24} y={830} scale={1.26} frame={frame} />
        </SvgCanvas>
      );
    }

    /* 12. DAWN CRIME SCENE AT LUFTHANSA BUILDING 261 WITH POLICE CARS, TAPE & ALARM BELL */
    case 'morning_alarm': {
      const strobe = Math.floor(frame / 6) % 2 === 0;
      const bellShake = Math.sin(frame * 1.6) * 14;
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-alarm"
            topColor={strobe ? '#3B0A1A' : '#16204A'}
            midColor="#4C1D44"
            bottomColor="#D97706"
            glowX={540}
            glowY={760}
            glowColor="#F59E0B"
            glowRadius={520}
            showClouds
          />
          <CitySkyline yBase={845} fill="#1E162B" windowColor="#FDE68A" />
          {/* Literal Lufthansa terminal with open bay & police tape */}
          <LufthansaTerminal x={540} y={850} scale={1.12} bayOpen frame={frame} showPoliceTape />
          <PerspectiveFloor yHorizon={850} baseColor="#1A202C" tileAltColor="#242C3D" />
          {/* Two parked flashing patrol cars */}
          <PoliceCar x={230} y={920} scale={1.08} frame={frame} />
          <PoliceCar x={860} y={925} scale={1.04} frame={frame} flipX />
          {/* Ringing alarm bell */}
          <g transform={`translate(540, 395) rotate(${bellShake})`}>
            <circle cx={0} cy={0} r={82} fill="#E63946" stroke={OUTLINE} strokeWidth={9} />
            <circle cx={0} cy={0} r={24} fill="#FFD60A" stroke={OUTLINE} strokeWidth={6} />
            <line x1={-120} y1={-36} x2={-158} y2={-62} stroke="#FFD60A" strokeWidth={10} strokeLinecap="round" />
            <line x1={120} y1={-36} x2={158} y2={-62} stroke="#FFD60A" strokeWidth={10} strokeLinecap="round" />
          </g>
          <ComicStamp x={540} y={1048} text="ALARMA · BÓVEDA VACÍA" color="#FFD60A" rotation={-3} scale={0.88} />
        </SvgCanvas>
      );
    }

    /* 13. 1978 FBI TASK-FORCE OFFICE WITH CORKBOARD, CABINETS, WINDOW BLINDS & DESK */
    case 'evidence_board': {
      const stringDraw = spring({frame, fps, config: {damping: 18, stiffness: 90}});
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={950} panelColor="#2B2320" seamColor="#1C1513" showRivets={false} />
          {/* Filing cabinets on sides */}
          <g transform="translate(30, 620)">
            <rect x={0} y={0} width={110} height={350} rx={6} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
            {[60, 170, 280].map((dy) => (
              <g key={dy}>
                <line x1={8} y1={dy} x2={102} y2={dy} stroke={OUTLINE} strokeWidth={5} />
                <rect x={36} y={dy - 26} width={38} height={10} rx={3} fill="#CBD5E1" />
              </g>
            ))}
          </g>
          {/* Large corkboard centerpiece */}
          <rect x={150} y={255} width={780} height={685} rx={18} fill="#92400E" stroke="#1E140B" strokeWidth={16} />
          {/* Red yarn connections */}
          <g stroke="#E63946" strokeWidth={7} opacity={stringDraw}>
            <line x1={325} y1={430} x2={540} y2={625} />
            <line x1={755} y1={435} x2={540} y2={625} />
            <line x1={325} y1={430} x2={755} y2={435} />
            <line x1={540} y1={625} x2={345} y2={815} />
            <line x1={540} y1={625} x2={735} y2={815} />
          </g>
          {[
            {x: 325, y: 430, r: -6, label: 'BURKE'},
            {x: 755, y: 435, r: 7, label: 'DESIMONE'},
            {x: 540, y: 625, r: -2, label: 'JFK 261'},
            {x: 345, y: 815, r: 5, label: 'SILENCIO'},
            {x: 735, y: 815, r: -5, label: '$6M'},
          ].map((card, idx) => (
            <g key={idx} transform={`translate(${card.x}, ${card.y}) rotate(${card.r})`}>
              <rect x={-96} y={-72} width={192} height={152} rx={6} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
              <rect x={-80} y={-56} width={160} height={92} fill={idx === 4 ? '#047857' : '#1E293B'} />
              <circle cx={0} cy={-70} r={10} fill="#E63946" stroke={OUTLINE} strokeWidth={3} />
              <text x={0} y={62} textAnchor="middle" fill={OUTLINE} fontSize={24} fontWeight={900} fontFamily="Montserrat, sans-serif">
                {card.label}
              </text>
            </g>
          ))}
          {/* Task-force desk foreground with folders & lamp */}
          <rect x={-120} y={965} width={1320} height={600} fill="#3F271B" stroke={OUTLINE} strokeWidth={8} />
          <rect x={210} y={935} width={220} height={58} rx={4} fill="#FDE68A" stroke={OUTLINE} strokeWidth={5} />
          <rect x={680} y={930} width={180} height={64} rx={4} fill="#D97706" stroke={OUTLINE} strokeWidth={5} />
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }

    /* 14. 1978 QUEENS NIGHT STREET — BRICK STOREFRONTS, ROBERT'S LOUNGE NEON, PINK LUXURY COUPE */
    case 'luxury_cars': {
      const carX = interpolate(progress, [0, 1], [-180, 545]);
      const sparkle = 0.6 + 0.4 * Math.sin(frame * 0.35);
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-lux"
            topColor="#130926"
            midColor="#2E0A4F"
            bottomColor="#141824"
            glowX={760}
            glowY={440}
            glowColor="#EC4899"
            glowRadius={360}
            showStars
            showClouds
          />
          <CitySkyline yBase={785} fill="#0F091C" windowColor="#F472B6" />
          {/* Brick storefront row */}
          <g transform="translate(0, 440)">
            <rect x={-60} y={0} width={500} height={470} fill="#3B1D2E" stroke={OUTLINE} strokeWidth={7} />
            <rect x={440} y={-50} width={680} height={520} fill="#2A173B" stroke={OUTLINE} strokeWidth={7} />
            {/* Awning */}
            <polygon points="460,210 1060,210 1090,268 430,268" fill="#E63946" stroke={OUTLINE} strokeWidth={6} />
            {/* Warm bar windows */}
            {[490, 680, 870].map((wx, i) => (
              <rect key={i} x={wx} y={288} width={140} height={155} rx={6} fill="#FDE68A" opacity={0.42} stroke={OUTLINE} strokeWidth={6} />
            ))}
            {/* Neon marquee */}
            <rect x={545} y={40} width={440} height={118} rx={16} fill="#1E1B4B" stroke="#F472B6" strokeWidth={8} />
            <text x={765} y={96} textAnchor="middle" fill="#FDE047" fontSize={36} fontWeight={900} fontFamily="Montserrat, sans-serif">
              ROBERT&apos;S
            </text>
            <text x={765} y={136} textAnchor="middle" fill="#F472B6" fontSize={28} fontWeight={900} letterSpacing={4} fontFamily="Montserrat, sans-serif">
              LOUNGE
            </text>
          </g>
          {/* Sidewalk + curb + wet street */}
          <rect x={-140} y={880} width={1360} height={54} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
          <PerspectiveFloor yHorizon={934} baseColor="#16161D" tileAltColor="#261D30" lineColor="#0F1117" />
          <StreetLamp x={105} y={890} h={390} color="#FDE047" />
          {/* Pink luxury Cadillac coupe */}
          <g transform={`translate(${carX}, 905)`}>
            <polygon points="220,16 560,-52 560,95 220,58" fill="#FEF08A" opacity={0.32} />
            <path
              d="M -255 62 L -250 -10 L -150 -24 L -70 -96 L 95 -96 L 165 -26 L 260 -12 L 265 62 Z"
              fill="#EC4899"
              stroke={OUTLINE}
              strokeWidth={8}
              strokeLinejoin="round"
            />
            <polygon points="-55,-80 82,-80 132,-26 -110,-26" fill="#BAE6FD" stroke={OUTLINE} strokeWidth={5} />
            <circle cx={-155} cy={62} r={46} fill="#0F1117" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={-155} cy={62} r={24} fill="#FDE047" />
            <circle cx={155} cy={62} r={46} fill="#0F1117" stroke={OUTLINE} strokeWidth={4} />
            <circle cx={155} cy={62} r={24} fill="#FDE047" />
            <polygon
              points="18,-120 30,-86 64,-74 30,-62 18,-28 6,-62 -28,-74 6,-86"
              fill="#FFFFFF"
              opacity={sparkle}
            />
          </g>
        </SvgCanvas>
      );
    }

    /* 15. GLAMOROUS 1978 VIP CLUB / CASINO INTERIOR — CURTAINS, DISCO BALL, CHAMPAGNE & CROSSHAIR */
    case 'reckless_spending': {
      const targetScale = interpolate(progress, [0, 1], [1.42, 0.9]);
      return (
        <SvgCanvas>
          <BrickWallLayer yStart={0} height={885} baseColor="#24103B" mortarColor="#150826" accentColor="#3B1960" />
          {/* Velvet theater curtains on left & right */}
          <path d="M -80 0 Q 150 420 -40 940 L -140 940 L -140 0 Z" fill="#881337" stroke={OUTLINE} strokeWidth={7} />
          <path d="M 1160 0 Q 930 420 1120 940 L 1220 940 L 1220 0 Z" fill="#881337" stroke={OUTLINE} strokeWidth={7} />
          {/* Disco ball & rays */}
          <line x1={540} y1={-40} x2={540} y2={300} stroke="#CBD5E1" strokeWidth={5} />
          <circle cx={540} cy={340} r={58} fill="#E2E8F0" stroke={OUTLINE} strokeWidth={7} />
          {[-260, -130, 0, 130, 260].map((dx, i) => (
            <polygon key={i} points={`540,340 ${540 + dx - 30},1080 ${540 + dx + 30},1080`} fill="#FDE047" opacity={0.07} />
          ))}
          <PerspectiveFloor yHorizon={885} baseColor="#160B24" tileAltColor="#281640" lineColor="#0F1117" />
          {/* VIP champagne table */}
          <rect x={390} y={885} width={300} height={140} rx={12} fill="#7F1D1D" stroke={OUTLINE} strokeWidth={7} />
          <ellipse cx={540} cy={885} rx={170} ry={26} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
          <rect x={515} y={805} width={50} height={70} rx={8} fill="#CBD5E1" stroke={OUTLINE} strokeWidth={5} />
          <FlyingBills frame={frame} count={18} speed={1.3} />
          <CartoonCharacter
            x={320}
            y={825}
            scale={1.45}
            variant="desimone"
            pose="celebrating"
            expression="smirk"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={755}
            y={835}
            scale={1.42}
            flipX
            variant="burke"
            pose="celebrating"
            expression="speaking"
            frame={frame + 10}
            fps={fps}
          />
          {/* FBI Target crosshair closing in */}
          <g transform={`translate(540, 690) scale(${targetScale})`} opacity={0.9}>
            <circle cx={0} cy={0} r={245} fill="none" stroke="#E63946" strokeWidth={14} />
            <circle cx={0} cy={0} r={140} fill="none" stroke="#E63946" strokeWidth={9} />
            <line x1={-305} y1={0} x2={305} y2={0} stroke="#E63946" strokeWidth={8} />
            <line x1={0} y1={-305} x2={0} y2={305} stroke="#E63946" strokeWidth={8} />
          </g>
        </SvgCanvas>
      );
    }

    /* 16. CRAMPED FBI SURVEILLANCE VAN / WIRETAP ROOM INTERIOR */
    case 'fbi_surveillance': {
      const reelRot = frame * 5;
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={825} panelColor="#0F1F2E" seamColor="#08121C" />
          {/* Slit surveillance window showing street & glowing bar */}
          <g transform="translate(540, 325)">
            <rect x={-370} y={-75} width={740} height={150} rx={10} fill="#080E1E" stroke={OUTLINE} strokeWidth={10} />
            <rect x={120} y={-32} width={160} height={54} rx={8} fill="#1E1B4B" stroke="#F472B6" strokeWidth={4} />
            <text x={200} y={4} textAnchor="middle" fill="#FDE047" fontSize={22} fontWeight={900} fontFamily="Montserrat, sans-serif">
              LOUNGE
            </text>
            <circle cx={-180} cy={22} r={24} fill="#EC4899" opacity={0.85} />
          </g>
          {/* Steel equipment desk */}
          <rect x={-100} y={760} width={1280} height={700} fill="#1E293B" stroke={OUTLINE} strokeWidth={8} />
          {/* Tape recorder deck */}
          <g transform="translate(540, 580)">
            <rect x={-260} y={-110} width={520} height={220} rx={20} fill="#1F2937" stroke={OUTLINE} strokeWidth={8} />
            {[-120, 120].map((rx, idx) => (
              <g key={idx} transform={`translate(${rx}, 0) rotate(${reelRot})`}>
                <circle cx={0} cy={0} r={74} fill="#0F172A" stroke="#94A3B8" strokeWidth={6} />
                <line x1={-58} y1={0} x2={58} y2={0} stroke="#94A3B8" strokeWidth={8} />
                <line x1={0} y1={-58} x2={0} y2={58} stroke="#94A3B8" strokeWidth={8} />
                <circle cx={0} cy={0} r={18} fill="#E63946" />
              </g>
            ))}
          </g>
          {/* Live audio waveform */}
          <g transform="translate(185, 742)">
            {Array.from({length: 24}).map((_, i) => {
              const h = 14 + Math.abs(Math.sin(frame * 0.28 + i * 0.65)) * 52;
              return <rect key={i} x={i * 30} y={-h / 2} width={18} height={h} rx={6} fill="#10B981" />;
            })}
          </g>
          <CartoonCharacter
            x={540}
            y={915}
            scale={1.48}
            variant="agent"
            pose="pointing"
            expression="deadpan"
            frame={frame}
            fps={fps}
          />
          <AmbientDust frame={frame} color="#6EE7B7" />
        </SvgCanvas>
      );
    }

    /* 17. INTERROGATION / COURTHOUSE CORRIDOR — FALLING DOMINO EFFECT */
    case 'domino_fall': {
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={950} panelColor="#261318" seamColor="#170A0E" />
          {/* Barred high windows casting diagonal light shafts */}
          {[220, 540, 860].map((wx, idx) => (
            <g key={idx}>
              <polygon points={`${wx - 70},410 ${wx + 70},410 ${wx + 190},1080 ${wx - 10},1080`} fill="#FDE68A" opacity={0.07} />
              <rect x={wx - 70} y={290} width={140} height={120} rx={6} fill="#111827" stroke={OUTLINE} strokeWidth={7} />
              {[-30, 0, 30].map((bx) => (
                <line key={bx} x1={wx + bx} y1={290} x2={wx + bx} y2={410} stroke="#475569" strokeWidth={7} />
              ))}
            </g>
          ))}
          {/* Interrogation room doors */}
          {[140, 940].map((dx, idx) => (
            <rect key={idx} x={dx - 75} y={535} width={150} height={415} fill="#3F271B" stroke={OUTLINE} strokeWidth={8} />
          ))}
          <PerspectiveFloor yHorizon={950} baseColor="#160B0E" tileAltColor="#241218" />
          {[0, 1, 2, 3, 4].map((idx) => {
            const startAt = idx * 0.14;
            const localT = Math.min(1, Math.max(0, (progress - startAt) / 0.28));
            const angle = localT * (idx === 4 ? 86 : 62);
            const x = 220 + idx * 165;
            return (
              <g key={idx} transform={`translate(${x}, 960) rotate(${angle})`}>
                <rect x={-48} y={-340} width={96} height={340} rx={14} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={8} />
                <line x1={-36} y1={-170} x2={36} y2={-170} stroke={OUTLINE} strokeWidth={6} />
                <circle cx={0} cy={-255} r={16} fill="#E63946" />
                <circle cx={-16} cy={-105} r={12} fill={OUTLINE} />
                <circle cx={16} cy={-65} r={12} fill={OUTLINE} />
              </g>
            );
          })}
          <path d="M 540 280 L 490 420 L 560 470 L 460 620" fill="none" stroke="#F8FAFC" strokeWidth={5} opacity={0.45 * progress} />
          <path d="M 540 280 L 630 410 L 580 510 L 700 610" fill="none" stroke="#F8FAFC" strokeWidth={4} opacity={0.35 * progress} />
        </SvgCanvas>
      );
    }

    /* 18. FEDERAL PRISON CELL — BARRED WINDOW, BUNK, BOLTED TABLE, GOLDEN HANDCUFFS */
    case 'golden_handcuffs': {
      const snap = spring({frame: Math.max(0, frame - 14), fps, config: {damping: 9, stiffness: 220}});
      return (
        <SvgCanvas>
          <ConcreteWallLayer yStart={0} height={920} panelColor="#1F2430" seamColor="#121620" />
          {/* Barred high cell window with dawn shaft */}
          <polygon points="390,340 690,340 890,1150 220,1150" fill="#FDE68A" opacity={0.09} />
          <rect x={390} y={240} width={300} height={150} rx={6} fill="#3B4F75" stroke={OUTLINE} strokeWidth={9} />
          {[450, 510, 570, 630].map((bx) => (
            <line key={bx} x1={bx} y1={240} x2={bx} y2={390} stroke="#0F172A" strokeWidth={12} />
          ))}
          {/* Prison bunk bed silhouette on left */}
          <rect x={40} y={640} width={280} height={36} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
          <rect x={40} y={760} width={280} height={42} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
          <PerspectiveFloor yHorizon={920} baseColor="#141821" tileAltColor="#1E2430" />
          {/* Bolted steel table */}
          <rect x={220} y={905} width={640} height={44} rx={8} fill="#475569" stroke={OUTLINE} strokeWidth={7} />
          <rect x={320} y={949} width={40} height={240} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
          <rect x={720} y={949} width={40} height={240} fill="#334155" stroke={OUTLINE} strokeWidth={6} />
          {/* Foreground cell bars shadow */}
          {Array.from({length: 7}).map((_, idx) => (
            <rect key={idx} x={105 + idx * 140} y={-100} width={18} height={1450} fill="#0F172A" opacity={0.38} />
          ))}
          <CashBundle x={540} y={872} scale={2.05} />
          {/* Heavy gold handcuffs snapping */}
          <g transform={`translate(540, ${600 + snap * 55})`}>
            <circle cx={-165 + snap * 24} cy={0} r={116} fill="none" stroke="#FFD60A" strokeWidth={34} />
            <circle cx={-165 + snap * 24} cy={0} r={116} fill="none" stroke={OUTLINE} strokeWidth={7} />
            <circle cx={165 - snap * 24} cy={0} r={116} fill="none" stroke="#FFD60A" strokeWidth={34} />
            <circle cx={165 - snap * 24} cy={0} r={116} fill="none" stroke={OUTLINE} strokeWidth={7} />
            <line x1={-48} y1={0} x2={48} y2={0} stroke="#F59E0B" strokeWidth={24} strokeLinecap="round" />
            <line x1={-48} y1={0} x2={48} y2={0} stroke={OUTLINE} strokeWidth={5} />
          </g>
        </SvgCanvas>
      );
    }

    /* 19. FOGGY JFK CARGO DOCK ALLEY — EMPTY OPEN CRATE, STREETLAMP & VANISHING BILLS */
    case 'vanished_cash': {
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-vanish"
            topColor="#060B1E"
            midColor="#0F1C36"
            bottomColor="#141824"
            glowX={540}
            glowY={540}
            glowColor="#10B981"
            glowRadius={420}
            showStars
            showClouds
          />
          <CitySkyline yBase={840} fill="#0A1224" windowColor="#6EE7B7" />
          {/* Warehouse loading dock walls flanking alley */}
          <BrickWallLayer yStart={460} height={440} baseColor="#1B2130" mortarColor="#0E131F" accentColor="#262E42" />
          <LufthansaTerminal x={540} y={890} scale={0.9} bayOpen frame={frame} />
          <PerspectiveFloor yHorizon={890} baseColor="#141824" tileAltColor="#1E2536" />
          <StreetLamp x={135} y={910} h={420} color="#A7F3D0" />
          <StreetLamp x={945} y={910} h={420} color="#A7F3D0" />
          <FlyingBills frame={frame} count={14} speed={0.95} direction="up" opacity={0.68} />
          {/* Open empty crate */}
          <g transform="translate(540, 915)">
            <polygon points="-215,-78 215,-78 255,115 -255,115" fill="#78350F" stroke={OUTLINE} strokeWidth={8} />
            <polygon points="-215,-78 215,-78 175,-145 -175,-145" fill="#1E1B18" stroke={OUTLINE} strokeWidth={7} />
            <line x1={-145} y1={-38} x2={145} y2={78} stroke="#451A03" strokeWidth={6} />
            <line x1={145} y1={-38} x2={-145} y2={78} stroke="#451A03" strokeWidth={6} />
          </g>
          <text
            x={540}
            y={565 + Math.sin(frame * 0.14) * 18}
            textAnchor="middle"
            fill="#10B981"
            stroke={OUTLINE}
            strokeWidth={12}
            paintOrder="stroke fill"
            fontSize={290}
            fontWeight={900}
            fontFamily="Montserrat, sans-serif"
            opacity={0.92}
          >
            ?
          </text>
          <AmbientDust frame={frame} color="#A7F3D0" />
        </SvgCanvas>
      );
    }

    /* 20. SEAMLESS LOOP BRIDGE — MORPHS DIRECTLY INTO SCENE 1 (airport_clock) */
    case 'loop_bridge': {
      const morphToHook = Math.min(1, Math.max(0, (progress - 0.35) / 0.55));
      const hourAngle = interpolate(morphToHook, [0, 1], [90, 120]);
      const minAngle = interpolate(morphToHook, [0, 1], [-360, -18]);
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-loop"
            topColor="#050A1B"
            midColor="#112147"
            bottomColor="#1E2942"
            glowX={540}
            glowY={580}
            glowColor="#FFB703"
            glowRadius={460}
            showStars
            showClouds
            cloudOffset={0}
          />
          <CitySkyline yBase={920} fill="#091022" windowColor="#FFB703" />
          <AirportRunway yHorizon={940} frame={frame} showTerminal showTower showJet />
          <SpotlightCone cx={540} topY={110} bottomWidth={780} bottomY={1220} color="#FFD60A" opacity={0.11} />
          <FlyingBills frame={frame} count={14} speed={1.15} opacity={0.82} />
          {/* Phone fades smoothly back into exact Scene 1 clock + runway */}
          <g opacity={1 - morphToHook}>
            <RotaryPhone x={540} y={760} scale={1.1} shake={Math.sin(frame * 1.8) * 6} ringFrame={frame} />
          </g>
          <g opacity={0.35 + morphToHook * 0.65}>
            <AnalogClock
              x={540}
              y={565}
              radius={178}
              hourAngle={hourAngle}
              minuteAngle={minAngle}
              accent="#E63946"
              label={morphToHook > 0.55 ? '04:00 AM' : '03:00 AM'}
            />
          </g>
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }
  }
};
