import React from 'react';
import {interpolate, spring} from 'remotion';
import type {CameraMood, SceneType} from '../types';
import {
  AmbientParticles,
  AnimatedRain,
  CartoonCloud,
  JungleLayer,
  LightningBolt,
  RiverRipples,
  SkyBackdrop,
  SpeedLines,
  SunRays,
  TropicalLeaf,
} from './CartoonBackgrounds';
import {CartoonCharacter} from './CartoonCharacter';

const OUTLINE = '#141414';

interface SceneProps {
  frame: number;
  fps: number;
  durationInFrames: number;
}

/** Scene 1 (Hook): Falling strapped to an airplane seat through storm clouds */
const StormFallScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const spin = interpolate(frame, [0, durationInFrames], [-16, 18]);
  const dropY = interpolate(frame, [0, durationInFrames], [960, 1080]);
  const cloudDrift = interpolate(frame, [0, durationInFrames], [0, -240]);
  const flash = Math.max(0, Math.sin(frame * 0.48) > 0.88 ? 0.35 : 0);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s1" topColor="#17325C" midColor="#2B5B8C" bottomColor="#5AA3B8" />
      {flash > 0 && <rect width={1080} height={1920} fill="#FFF7B8" opacity={flash} />}

      {/* Storm clouds rising past as she falls */}
      <CartoonCloud x={180} y={420 + cloudDrift * 0.7} scale={1.5} fill="#5C7596" shadow="#3E5370" />
      <CartoonCloud x={900} y={660 + cloudDrift * 0.9} scale={1.7} fill="#4F698C" shadow="#324663" />
      <CartoonCloud x={200} y={1360 + cloudDrift * 1.1} scale={1.85} fill="#6F8BAE" shadow="#496485" />
      <CartoonCloud x={880} y={1620 + cloudDrift * 1.2} scale={1.65} fill="#7B97B8" shadow="#506B8C" />

      <LightningBolt x={200} y={980} scale={1.1} rotation={12} opacity={frame % 18 < 6 ? 1 : 0.45} />
      <LightningBolt x={900} y={960} scale={0.9} rotation={-18} opacity={frame % 22 > 14 ? 1 : 0.4} />

      <SpeedLines frame={frame} count={18} vertical color="rgba(255,255,255,0.5)" />

      {/* Falling Airplane Seat Row */}
      <g transform={`translate(540, ${dropY}) rotate(${spin})`}>
        {/* Debris puffs */}
        <circle cx={-170} cy={-120} r={24} fill="#E5E9F0" stroke={OUTLINE} strokeWidth={4} />
        <rect x={150} y={-90} width={52} height={22} rx={6} fill="#D94B43" stroke={OUTLINE} strokeWidth={4} transform={`rotate(${frame * 6} 176 -79)`} />

        {/* Row of 3 seats */}
        <g transform="translate(0, 60)">
          <rect x={-195} y={-140} width={390} height={195} rx={26} fill="#365B8A" stroke={OUTLINE} strokeWidth={6} />
          <rect x={-180} y={-126} width={115} height={162} rx={16} fill="#4672AA" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-58} y={-126} width={115} height={162} rx={16} fill="#4F7EBA" stroke={OUTLINE} strokeWidth={4} />
          <rect x={64} y={-126} width={115} height={162} rx={16} fill="#4672AA" stroke={OUTLINE} strokeWidth={4} />
          {/* Metal frame underneath */}
          <rect x={-215} y={40} width={430} height={36} rx={10} fill="#B8C4D4" stroke={OUTLINE} strokeWidth={5} />
          <line x1={-150} y1={76} x2={-170} y2={140} stroke="#8292A6" strokeWidth={12} strokeLinecap="round" />
          <line x1={150} y1={76} x2={170} y2={140} stroke="#8292A6" strokeWidth={12} strokeLinecap="round" />
        </g>

        {/* Character strapped to the middle seat */}
        <CartoonCharacter
          x={0}
          y={20}
          scale={2.05}
          pose="falling"
          expression="panicked"
          variant="juliane"
          hasGlasses
          frame={frame}
          fps={fps}
        />

        {/* Seatbelt strap across waist */}
        <path
          d="M -92 185 L 92 185 L 86 218 L -86 218 Z"
          fill="#F4D35E"
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <rect x={-24} y={180} width={48} height={44} rx={8} fill="#D9DFE8" stroke={OUTLINE} strokeWidth={4.5} />
      </g>

      <AnimatedRain frame={frame} count={32} opacity={0.4} />
      <AmbientParticles variant="rain_mist" frame={frame} count={14} opacity={0.5} />
      <AmbientParticles variant="sparks" frame={frame} count={8} color="#FFF05A" secondaryColor="#8BE9FD" opacity={flash > 0 ? 0.95 : 0.45} />
    </svg>
  );
};

/** Scene 2: Lightning striking airplane wing over Amazon storm clouds */
const PlaneLightningScene: React.FC<SceneProps> = ({frame, durationInFrames}) => {
  const planeX = interpolate(frame, [0, durationInFrames], [470, 580]);
  const planeY = interpolate(frame, [0, durationInFrames], [1050, 1010]) + Math.sin(frame * 0.45) * 14;
  const hitPulse = 1 + Math.sin(frame * 0.7) * 0.14;
  const strikeVisible = frame > 6;
  const cloudShift = interpolate(frame, [0, durationInFrames], [0, -68]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s2" topColor="#2B1C4F" midColor="#6F2F6E" bottomColor="#F28552" />
      <SunRays cx={540} cy={1450} frame={frame} color="#FFC26B" opacity={0.22} />

      <CartoonCloud x={180 + cloudShift * 0.6} y={1360} scale={1.9} fill="#5C3B6E" shadow="#3E234D" />
      <CartoonCloud x={880 + cloudShift * 0.9} y={1320} scale={1.75} fill="#6E447D" shadow="#432750" />
      <CartoonCloud x={540 + cloudShift * 0.45} y={1560} scale={2.4} fill="#8C5387" shadow="#592F59" />
      <JungleLayer yBase={1580} color="#174D3A" highlightColor="#2D8B62" offsetX={cloudShift * 0.35} height={420} trees={8} />

      {/* Dramatic Cartoon Airplane */}
      <g transform={`translate(${planeX}, ${planeY}) rotate(-11) scale(1.25)`}>
        {/* Tail fin */}
        <path d="M -280 -20 L -340 -145 L -225 -140 L -185 -15 Z" fill="#D94B43" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
        {/* Fuselage */}
        <path
          d="M -290 -10 Q -260 -62 -160 -62 L 210 -56 Q 315 -42 325 2 Q 315 44 210 48 L -160 46 Q -270 36 -290 -10 Z"
          fill="#F4F7FB"
          stroke={OUTLINE}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Red airline stripe */}
        <path d="M -278 4 L 308 8 L 295 28 L -255 24 Z" fill="#E34B42" stroke={OUTLINE} strokeWidth={4} />
        {/* Windows */}
        {Array.from({length: 9}).map((_, idx) => (
          <rect
            key={idx}
            x={-165 + idx * 36}
            y={-32}
            width={22}
            height={26}
            rx={7}
            fill="#FFE066"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        ))}
        {/* Cockpit windshield */}
        <path d="M 190 -44 L 250 -42 Q 290 -30 296 -8 L 190 -8 Z" fill="#70D6FF" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        {/* Front wing */}
        <path d="M -30 24 L -150 175 L -30 175 L 95 26 Z" fill="#DCE4F0" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
        {/* Cracked wing engine fire */}
        {strikeVisible && (
          <g transform={`translate(-80, 128) scale(${hitPulse})`}>
            <circle cx={0} cy={0} r={62} fill="#FF6B35" stroke={OUTLINE} strokeWidth={5} />
            <circle cx={4} cy={4} r={38} fill="#FFE047" />
            <circle cx={0} cy={0} r={18} fill="#FFFFFF" />
          </g>
        )}
      </g>

      {/* Main Lightning Strike */}
      {strikeVisible && (
        <g>
          <polygon
            points="690,420 560,720 645,720 450,1170 660,780 570,780 780,420"
            fill="#FFF05A"
            stroke={OUTLINE}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <polygon points="700,450 595,695 660,695 495,1085 635,775 585,775 740,450" fill="#FFFFFF" />
        </g>
      )}
      <AmbientParticles variant="sparks" frame={frame} count={18} opacity={strikeVisible ? 0.9 : 0.3} />
    </svg>
  );
};

/** Scene 3: Inside spinning chaotic cabin with flashing red alarms */
const SpinningCabinScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const tilt = interpolate(frame, [0, durationInFrames], [-14, 16]);
  const alarmGlow = Math.sin(frame * 0.65) > 0 ? 0.45 : 0.08;
  const luggageRot = frame * 7;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s3" topColor="#262C47" midColor="#403B5E" bottomColor="#634055" />
      <rect width={1080} height={1920} fill="#FF2D55" opacity={alarmGlow * 0.35} />

      <g transform={`translate(540, 1020) rotate(${tilt})`}>
        {/* Cabin cutaway walls */}
        <rect x={-490} y={-580} width={980} height={1160} rx={120} fill="#D9E2EC" stroke={OUTLINE} strokeWidth={8} />
        <rect x={-430} y={-500} width={860} height={990} rx={90} fill="#EEF2F6" stroke={OUTLINE} strokeWidth={5} />

        {/* Overhead luggage bins */}
        <rect x={-410} y={-460} width={820} height={130} rx={24} fill="#829AB1" stroke={OUTLINE} strokeWidth={6} />
        <rect x={-370} y={-430} width={340} height={80} rx={12} fill="#9FB3C8" stroke={OUTLINE} strokeWidth={4} />
        <rect x={30} y={-430} width={340} height={80} rx={12} fill="#9FB3C8" stroke={OUTLINE} strokeWidth={4} />

        {/* Red flashing alarm beacon */}
        <circle cx={0} cy={-390} r={34} fill="#FF3B30" stroke={OUTLINE} strokeWidth={5} />
        <circle cx={0} cy={-390} r={62} fill="#FF3B30" opacity={alarmGlow} />

        {/* Porthole windows showing electric storm outside */}
        <rect x={-370} y={-180} width={150} height={210} rx={75} fill="#214E82" stroke={OUTLINE} strokeWidth={6} />
        <rect x={220} y={-180} width={150} height={210} rx={75} fill="#214E82" stroke={OUTLINE} strokeWidth={6} />
        <LightningBolt x={-295} y={-75} scale={0.42} rotation={8} />
        <LightningBolt x={295} y={-75} scale={0.4} rotation={-10} />

        {/* Dangling oxygen masks */}
        {[-180, 180].map((mx, i) => (
          <g key={i} transform={`translate(${mx}, -320) rotate(${Math.sin(frame * 0.4 + i) * 18})`}>
            <line x1={0} y1={0} x2={0} y2={160} stroke="#F5F7FA" strokeWidth={8} />
            <ellipse cx={0} cy={175} rx={26} ry={22} fill="#FFD60A" stroke={OUTLINE} strokeWidth={4.5} />
          </g>
        ))}

        {/* Flying suitcase & coffee cup */}
        <g transform={`translate(-240, ${170 + Math.sin(frame * 0.35) * 40}) rotate(${luggageRot})`}>
          <rect x={-55} y={-40} width={110} height={80} rx={12} fill="#F4A261" stroke={OUTLINE} strokeWidth={5} />
          <rect x={-22} y={-58} width={44} height={20} rx={5} fill="none" stroke={OUTLINE} strokeWidth={5} />
        </g>
        <g transform={`translate(250, ${-10 + Math.cos(frame * 0.4) * 38}) rotate(${-luggageRot * 1.1})`}>
          <rect x={-20} y={-28} width={40} height={56} rx={6} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4.5} />
          <rect x={-22} y={-34} width={44} height={12} rx={3} fill="#D94B43" stroke={OUTLINE} strokeWidth={4} />
        </g>

        {/* Central Cabin Seat + Juliane */}
        <rect x={-165} y={40} width={330} height={310} rx={36} fill="#365B8A" stroke={OUTLINE} strokeWidth={6} />
        <CartoonCharacter
          x={0}
          y={135}
          scale={2.0}
          pose="falling"
          expression="panicked"
          variant="juliane"
          hasGlasses
          frame={frame}
          fps={fps}
        />
        <rect x={-96} y={288} width={192} height={34} rx={8} fill="#FFD60A" stroke={OUTLINE} strokeWidth={5} />
      </g>
      <AmbientParticles variant="sparks" frame={frame} count={14} color="#FFD60A" secondaryColor="#FF4D6D" opacity={0.78} />
    </svg>
  );
};

/** Scene 4: High-altitude dive toward endless emerald Amazon */
const AbyssDescentScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const canopyScale = interpolate(frame, [0, durationInFrames], [0.95, 1.38]);
  const girlScale = interpolate(frame, [0, durationInFrames], [1.75, 1.2]);
  const girlY = interpolate(frame, [0, durationInFrames], [890, 1180]);
  const cloudDrift = interpolate(frame, [0, durationInFrames], [0, -75]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s4" topColor="#1A659E" midColor="#4EA8DE" bottomColor="#9EE493" />
      <SunRays cx={540} cy={380} frame={frame} color="#FFFFFF" opacity={0.2} />

      {/* Huge fluffy horizon clouds */}
      <CartoonCloud x={140 + cloudDrift * 0.7} y={760 + cloudDrift * 0.35} scale={1.55} />
      <CartoonCloud x={960 - cloudDrift * 0.6} y={840 + cloudDrift * 0.25} scale={1.7} />

      {/* Vast Amazon Carpet growing below */}
      <g transform={`translate(540, 1520) scale(${canopyScale}) translate(-540, -1520)`}>
        <JungleLayer yBase={1280} color="#218358" highlightColor="#56C596" height={720} trees={10} />
        <JungleLayer yBase={1420} color="#176643" highlightColor="#38B077" height={600} trees={8} />
        {/* Winding distant Amazon river ribbon */}
        <path
          d="M 220 1300 Q 620 1440 420 1620 T 760 1980"
          fill="none"
          stroke="#48BFE3"
          strokeWidth={58}
          strokeLinecap="round"
        />
        <path
          d="M 220 1300 Q 620 1440 420 1620 T 760 1980"
          fill="none"
          stroke="#1B4332"
          strokeWidth={6}
          opacity={0.4}
        />
        <JungleLayer yBase={1630} color="#104A30" highlightColor="#258057" height={420} trees={7} />
      </g>

      <SpeedLines frame={frame} count={16} vertical color="rgba(255,255,255,0.55)" />
      <AmbientParticles variant="rain_mist" frame={frame} count={14} color="#FFFFFF" opacity={0.42} />

      {/* Tiny distant birds for altitude scale */}
      {[0, 1, 2].map((b) => {
        const bx = 240 + b * 240 + Math.sin(frame * 0.08 + b) * 18;
        const wing = Math.sin(frame * 0.35 + b * 1.3) * 10;
        const by = 1020 + b * 90 + Math.cos(frame * 0.1 + b) * 12;
        return (
          <path
            key={b}
            d={`M ${bx} ${by} Q ${bx + 25} ${by - 24 + wing} ${bx + 48} ${by} Q ${bx + 72} ${by - 24 + wing} ${bx + 96} ${by}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Falling tiny silhouette character */}
      <CartoonCharacter
        x={540 + Math.sin(frame * 0.2) * 28}
        y={girlY}
        scale={girlScale}
        rotation={interpolate(frame, [0, durationInFrames], [-22, 18])}
        pose="falling"
        expression="shocked"
        variant="juliane"
        frame={frame}
        fps={fps}
      />
    </svg>
  );
};

/** Scene 5: Crashing through thick Amazon treetops like a cushion */
const TreetopImpactScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const impact = spring({frame, fps, config: {damping: 7, stiffness: 150}});
  const branchBounce = Math.sin(impact * Math.PI * 2) * 26;
  const girlY = interpolate(frame, [0, durationInFrames], [700, 1140], {
    extrapolateRight: 'clamp',
  });

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s5" topColor="#49B6FF" midColor="#90E0EF" bottomColor="#2D6A4F" />
      <SunRays cx={540} cy={220} frame={frame} color="#FFF3B0" opacity={0.32} />

      {/* Giant Canopy Layers */}
      <JungleLayer yBase={880} color="#1B6E47" highlightColor="#40C077" height={1100} trees={6} />
      <g transform={`translate(0, ${branchBounce})`}>
        {/* Huge foreground bouncy treetops */}
        <circle cx={190} cy={1260} r={280} fill="#2A9D5F" stroke={OUTLINE} strokeWidth={7} />
        <circle cx={890} cy={1240} r={290} fill="#2A9D5F" stroke={OUTLINE} strokeWidth={7} />
        <circle cx={540} cy={1420} r={340} fill="#38B86B" stroke={OUTLINE} strokeWidth={7} />
        <ellipse cx={480} cy={1240} rx={210} ry={100} fill="#5FD483" opacity={0.55} />
      </g>

      {/* Motion puff cloud at impact */}
      <CartoonCloud x={540} y={1180} scale={1.3 + impact * 0.45} fill="#E9F9E6" shadow="#B7E4C7" />

      {/* Character tumbling softly into canopy */}
      <CartoonCharacter
        x={540}
        y={girlY}
        scale={1.85}
        rotation={interpolate(frame, [0, durationInFrames], [-35, 16])}
        pose="falling"
        expression="shocked"
        variant="juliane"
        frame={frame}
        fps={fps}
      />

      {/* Exploding leaves */}
      {Array.from({length: 12}).map((_, idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        const dist = interpolate(frame, [0, durationInFrames], [40, 420]);
        const lx = 540 + Math.cos(angle) * dist;
        const ly = 1120 + Math.sin(angle) * dist * 0.85 - frame * 2;
        return (
          <TropicalLeaf
            key={idx}
            x={lx}
            y={ly}
            scale={0.34 + (idx % 3) * 0.12}
            rotation={idx * 35 + frame * 5}
            fill={idx % 2 === 0 ? '#52B788' : '#74C69D'}
          />
        );
      })}
      <AmbientParticles variant="leaves" frame={frame} count={14} opacity={0.9} />
    </svg>
  );
};

/** Scene 6: Waking up dizzy on muddy jungle floor next morning */
const JungleWakeupScene: React.FC<SceneProps> = ({frame, fps}) => {
  const starAngle = frame * 0.14;
  const leafSway = Math.sin(frame * 0.09) * 5;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s6" topColor="#3D9970" midColor="#76C893" bottomColor="#D9ED92" />

      {/* Diagonal golden morning sunbeams through trees */}
      <polygon points="100,0 380,0 820,1920 420,1920" fill="#FFF3B0" opacity={0.2 + Math.sin(frame * 0.08) * 0.04} />
      <polygon points="580,0 780,0 1080,1520 820,1520" fill="#FFF3B0" opacity={0.16 + Math.cos(frame * 0.07) * 0.04} />

      {/* Tall background trunks */}
      {[110, 340, 740, 960].map((tx, idx) => (
        <rect
          key={idx}
          x={tx - 45}
          y={0}
          width={90}
          height={1550}
          fill={idx % 2 === 0 ? '#5C4033' : '#6F4E37'}
          stroke={OUTLINE}
          strokeWidth={6}
        />
      ))}

      <JungleLayer yBase={1140} color="#2D6A4F" highlightColor="#52B788" height={500} trees={7} />

      {/* Muddy ground clearing */}
      <ellipse cx={540} cy={1660} rx={720} ry={290} fill="#7F5539" stroke={OUTLINE} strokeWidth={7} />
      <ellipse cx={540} cy={1610} rx={520} ry={130} fill="#9C6644" opacity={0.65} />

      {/* Cracked glasses on the mud */}
      <g transform="translate(260, 1595) rotate(-18)">
        <circle cx={-28} cy={0} r={22} fill="rgba(220,245,255,0.65)" stroke={OUTLINE} strokeWidth={4.5} />
        <circle cx={28} cy={0} r={22} fill="rgba(220,245,255,0.65)" stroke={OUTLINE} strokeWidth={4.5} />
        <line x1={-6} y1={0} x2={6} y2={0} stroke={OUTLINE} strokeWidth={4.5} />
        <line x1={-36} y1={-12} x2={-18} y2={14} stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Dizzy Juliane sitting up */}
      <CartoonCharacter
        x={560}
        y={1320}
        scale={2.15}
        pose="sitting"
        expression="dizzy"
        variant="juliane"
        hasBandage
        frame={frame}
        fps={fps}
      />

      {/* Orbiting cartoon dizzy stars */}
      {[0, 1, 2].map((i) => {
        const a = starAngle + (i * Math.PI * 2) / 3;
        const sx = 560 + Math.cos(a) * 125;
        const sy = 1045 + Math.sin(a) * 28;
        return (
          <g key={i} transform={`translate(${sx}, ${sy})`}>
            <polygon
              points="0,-24 7,-7 24,-7 10,4 15,21 0,10 -15,21 -10,4 -24,-7 -7,-7"
              fill="#FFD60A"
              stroke={OUTLINE}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
        );
      })}

      {/* Framing tropical leaves */}
      <TropicalLeaf x={40} y={1820} scale={1.1} rotation={24 + leafSway} />
      <TropicalLeaf x={1040} y={1830} scale={1.1} rotation={-28 - leafSway} fill="#25995C" />
      <AmbientParticles variant="light_motes" frame={frame} count={16} color="#FFF7B2" opacity={0.75} />
    </svg>
  );
};

/** Scene 7: Realizing she has only one sandal and a broken collarbone */
const OneSandalScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const qBounce = Math.sin(frame * 0.22) * 12;
  const layerShift = interpolate(frame, [0, durationInFrames], [0, -45]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s7" topColor="#4EA8DE" midColor="#80ED99" bottomColor="#38A3A5" />
      <JungleLayer yBase={1020} color="#22577A" highlightColor="#57CC99" offsetX={layerShift * 0.4} height={600} trees={6} />
      <JungleLayer yBase={1220} color="#2D6A4F" highlightColor="#52B788" offsetX={layerShift * 0.8} height={500} trees={8} />

      {/* Ground path */}
      <rect x={-40} y={1460} width={1160} height={520} fill="#B08968" stroke={OUTLINE} strokeWidth={7} />
      <ellipse cx={540} cy={1560} rx={300} ry={44} fill="#7F5539" opacity={0.35} />

      {/* Juliane standing injured with sling & missing one shoe */}
      <CartoonCharacter
        x={490}
        y={1210}
        scale={2.35}
        pose="injured"
        expression="determined"
        variant="juliane"
        hasBandage
        hasSling
        missingOneShoe
        frame={frame}
        fps={fps}
      />

      {/* Callout circle highlighting her bare foot / missing sandal */}
      <g transform={`translate(800, 1460) scale(${1 + Math.sin(frame * 0.16) * 0.04})`}>
        <circle r={92} fill="#FFF3B0" stroke={OUTLINE} strokeWidth={6} />
        <path
          d="M -42 18 L 28 18 Q 48 18 44 38 L -46 38 Z"
          fill="#F2647D"
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <line x1={-55} y1={-45} x2={55} y2={55} stroke="#E63946" strokeWidth={10} strokeLinecap="round" />
      </g>

      {/* Floating question marks (no map!) */}
      <text
        x={230}
        y={1040 + qBounce}
        fontSize={120}
        fontWeight={900}
        fill="#FFD60A"
        stroke={OUTLINE}
        strokeWidth={6}
        fontFamily="sans-serif"
      >
        ?
      </text>
      <text
        x={800}
        y={960 - qBounce * 0.8}
        fontSize={96}
        fontWeight={900}
        fill="#FFFFFF"
        stroke={OUTLINE}
        strokeWidth={6}
        fontFamily="sans-serif"
      >
        ?
      </text>
      <AmbientParticles variant="leaves" frame={frame} count={10} opacity={0.75} />
    </svg>
  );
};

/** Scene 8: Flashback to her biologist father's golden survival rule */
const FatherFlashbackScene: React.FC<SceneProps> = ({frame, fps}) => {
  const pulse = 1 + Math.sin(frame * 0.25) * 0.04;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s8" topColor="#FFE8A3" midColor="#F4C97E" bottomColor="#D99B52" />
      <SunRays cx={540} cy={960} frame={frame} color="#FFF8D6" opacity={0.3} />

      {/* Retro comic flashback frame */}
      <rect x={85} y={640} width={910} height={1060} rx={52} fill="#CBE8F6" stroke={OUTLINE} strokeWidth={10} />
      <rect x={115} y={670} width={850} height={1000} rx={40} fill="#E4F4FC" stroke={OUTLINE} strokeWidth={4} />

      {/* Simple blackboard / diagram of stream downhill */}
      <g transform={`translate(665, 975) scale(${pulse})`}>
        <rect x={-210} y={-195} width={420} height={315} rx={24} fill="#264653" stroke={OUTLINE} strokeWidth={7} />
        {/* Mountain */}
        <polygon points="-165,65 -60,-110 45,65" fill="#52B788" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        {/* Winding blue stream going down */}
        <path
          d="M -60 -35 Q 25 0 25 35 T 145 75"
          fill="none"
          stroke="#4CC9F0"
          strokeWidth={18}
          strokeLinecap="round"
        />
        {/* Arrow indicator */}
        <polygon points="168,75 130,52 130,98" fill="#FFD60A" stroke={OUTLINE} strokeWidth={3} />
        {/* Tiny house/village at bottom */}
        <rect x={110} y={-30} width={52} height={42} fill="#F4A261" stroke="#FFFFFF" strokeWidth={3} />
        <polygon points="100,-30 136,-62 172,-30" fill="#E76F51" stroke="#FFFFFF" strokeWidth={3} />
      </g>

      {/* Father character teaching */}
      <CartoonCharacter
        x={335}
        y={1310}
        scale={2.25}
        pose="pointing"
        expression="speaking"
        variant="father"
        hasGlasses
        frame={frame}
        fps={fps}
      />

      {/* Lightbulb idea icon */}
      <g transform={`translate(335, 840) scale(${1 + Math.sin(frame * 0.35) * 0.08})`}>
        <circle r={48} fill="#FFD60A" stroke={OUTLINE} strokeWidth={6} />
        <rect x={-18} y={40} width={36} height={22} rx={6} fill="#9BA8B4" stroke={OUTLINE} strokeWidth={5} />
        <line x1={0} y1={-66} x2={0} y2={-88} stroke="#FFD60A" strokeWidth={9} strokeLinecap="round" />
        <line x1={52} y1={-46} x2={72} y2={-62} stroke="#FFD60A" strokeWidth={9} strokeLinecap="round" />
        <line x1={-52} y1={-46} x2={-72} y2={-62} stroke="#FFD60A" strokeWidth={9} strokeLinecap="round" />
      </g>
      <AmbientParticles variant="light_motes" frame={frame} count={14} color="#FFF4B8" opacity={0.7} />
    </svg>
  );
};

/** Scene 9: Walking determinedly along the flowing jungle stream */
const StreamWalkScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const walkX = interpolate(frame, [0, durationInFrames], [360, 720]);
  const parallax = interpolate(frame, [0, durationInFrames], [0, -90]);
  const fernSway = Math.sin(frame * 0.11) * 5;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s9" topColor="#4CC9F0" midColor="#80ED99" bottomColor="#2D6A4F" />
      <SunRays cx={220} cy={220} frame={frame} color="#FFF8C4" opacity={0.26} />

      <JungleLayer yBase={980} color="#1B6E47" highlightColor="#40C077" offsetX={parallax * 0.4} height={600} trees={7} />
      <JungleLayer yBase={1180} color="#2B9348" highlightColor="#74C69D" offsetX={parallax * 0.7} height={480} trees={8} />

      {/* Winding turquoise stream */}
      <rect x={-40} y={1450} width={1160} height={540} fill="#1E96C8" stroke={OUTLINE} strokeWidth={7} />
      <RiverRipples yStart={1480} height={420} frame={frame} />
      <AmbientParticles variant="spray" frame={frame} count={12} color="#E0FBFF" opacity={0.65} />

      {/* Stepping stones */}
      <ellipse cx={260} cy={1560} rx={78} ry={28} fill="#8D99AE" stroke={OUTLINE} strokeWidth={5} />
      <ellipse cx={540} cy={1620} rx={92} ry={30} fill="#A3B1C6" stroke={OUTLINE} strokeWidth={5} />
      <ellipse cx={840} cy={1550} rx={82} ry={26} fill="#8D99AE" stroke={OUTLINE} strokeWidth={5} />

      {/* Determined Juliane walking downhill */}
      <CartoonCharacter
        x={walkX}
        y={1275}
        scale={2.1}
        pose="walking"
        expression="determined"
        variant="juliane"
        hasBandage
        hasSling
        missingOneShoe
        frame={frame}
        fps={fps}
      />

      {/* Foreground lush ferns */}
      <TropicalLeaf x={40} y={1890} scale={1.15} rotation={18 + fernSway} />
      <TropicalLeaf x={1020} y={1910} scale={1.2} rotation={-22 - fernSway} fill="#1E8750" />
      <AmbientParticles variant="leaves" frame={frame} count={8} opacity={0.7} />
    </svg>
  );
};

/** Scene 10: Dangerous river with lurking caiman and branch snake */
const CaimanRiverScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const caimanX = interpolate(frame, [0, durationInFrames], [940, 660]);
  const caimanBob = Math.sin(frame * 0.18) * 5;
  const snakeSway = Math.sin(frame * 0.25) * 14;
  const layerDrift = interpolate(frame, [0, durationInFrames], [0, -35]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s10" topColor="#2A6F97" midColor="#40916C" bottomColor="#1B4332" />
      <JungleLayer yBase={1020} color="#1B4332" highlightColor="#40916C" offsetX={layerDrift} height={500} trees={7} />

      {/* Overhanging tree branch + coiled green snake */}
      <path d="M -20 790 Q 320 740 520 845" fill="none" stroke="#5C4033" strokeWidth={52} strokeLinecap="round" />
      <path d="M -20 790 Q 320 740 520 845" fill="none" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(240, ${845 + snakeSway * 0.4})`}>
        <path
          d="M -20 -45 C 40 -45 45 25 -10 35 C -65 45 -50 115 18 115"
          fill="none"
          stroke="#70E000"
          strokeWidth={26}
          strokeLinecap="round"
        />
        <path
          d="M -20 -45 C 40 -45 45 25 -10 35 C -65 45 -50 115 18 115"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={5}
          strokeLinecap="round"
        />
        {/* Snake head & tongue */}
        <ellipse cx={28} cy={115} rx={24} ry={16} fill="#70E000" stroke={OUTLINE} strokeWidth={5} />
        <circle cx={34} cy={110} r={5} fill="#FFD60A" stroke={OUTLINE} strokeWidth={2.5} />
        <path d="M 52 115 L 78 115 L 88 106 M 78 115 L 88 124" fill="none" stroke="#FF3B30" strokeWidth={4} strokeLinecap="round" />
      </g>

      {/* Deep teal river */}
      <rect x={-40} y={1390} width={1160} height={600} fill="#146C78" stroke={OUTLINE} strokeWidth={7} />
      <RiverRipples yStart={1430} height={470} frame={frame} color="rgba(180,250,255,0.4)" />
      <AmbientParticles variant="spray" frame={frame} count={12} color="#B8F2FF" opacity={0.55} />

      {/* Caiman gliding in river */}
      <g transform={`translate(${caimanX}, ${1570 + caimanBob})`}>
        {/* Back ridges */}
        <path d="M -110 20 L -85 -14 L -60 12 L -30 -16 L -5 12 L 25 -18 L 55 12" fill="#2D6A4F" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
        {/* Head/snout above water */}
        <path d="M -140 24 Q -100 -24 -40 -14 Q 30 -36 80 -10 L 185 8 Q 200 22 182 32 L -135 32 Z" fill="#40916C" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
        {/* Glowing yellow eye */}
        <circle cx={-12} cy={-12} r={14} fill="#FFE047" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={-10} cy={-12} rx={3.5} ry={10} fill={OUTLINE} />
        {/* Teeth */}
        <polygon points="86,20 96,4 106,20" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
        <polygon points="122,22 132,6 142,22" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Stepping rock on left bank */}
      <ellipse cx={275} cy={1450} rx={155} ry={48} fill="#7F8C8D" stroke={OUTLINE} strokeWidth={6} />

      {/* Tense Juliane carefully keeping distance */}
      <CartoonCharacter
        x={270}
        y={1195}
        scale={2.0}
        pose="standing"
        expression="shocked"
        variant="juliane"
        hasBandage
        hasSling
        missingOneShoe
        frame={frame}
        fps={fps}
      />
    </svg>
  );
};

/** Scene 11: Dark indigo night storm, fireflies, insects & shivering */
const NightStormJungleScene: React.FC<SceneProps> = ({frame, fps}) => {
  const leafShake = Math.sin(frame * 0.32) * 2.5;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s11" topColor="#0B132B" midColor="#1C2541" bottomColor="#3A506B" />

      {/* Glowing moon peek */}
      <circle cx={820} cy={680} r={88 + Math.sin(frame * 0.08) * 6} fill="#FEF9C3" opacity={0.2} />
      <circle cx={820} cy={680} r={54} fill="#FEF08A" stroke={OUTLINE} strokeWidth={5} />

      <JungleLayer yBase={1080} color="#0F2C2E" highlightColor="#1C5D5E" height={600} trees={7} />
      <rect x={-40} y={1540} width={1160} height={440} fill="#16292B" stroke={OUTLINE} strokeWidth={7} />

      {/* Giant elephant-ear shelter leaf */}
      <g transform={`translate(520, ${1180 + leafShake}) rotate(${-18 + leafShake * 0.35})`}>
        <path
          d="M -290 60 Q -220 -170 40 -140 Q 250 -100 320 120 Q 100 50 -290 60 Z"
          fill="#227A4D"
          stroke={OUTLINE}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <line x1={-240} y1={42} x2={260} y2={78} stroke="#144D30" strokeWidth={6} />
      </g>

      {/* Shivering huddled Juliane */}
      <CartoonCharacter
        x={520}
        y={1360}
        scale={2.05}
        pose="huddled"
        expression="dizzy"
        variant="juliane"
        hasBandage
        hasSling
        missingOneShoe
        frame={frame}
        fps={fps}
      />

      <AnimatedRain frame={frame} count={48} opacity={0.6} />
      <AmbientParticles variant="rain_mist" frame={frame} count={14} color="#C7E8FF" opacity={0.42} />
      <AmbientParticles variant="fireflies" frame={frame} count={12} opacity={0.95} />
    </svg>
  );
};

/** Scene 12: Day 10 — discovering wooden canoe and palm-roofed hut */
const CanoeHutScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const approachX = interpolate(frame, [0, durationInFrames], [190, 340]);
  const sunLift = interpolate(frame, [0, durationInFrames], [1005, 965]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s12" topColor="#457B9D" midColor="#F4A261" bottomColor="#FFE5A3" />
      <SunRays cx={760} cy={sunLift} frame={frame} color="#FFF3B0" opacity={0.32} />
      <circle cx={760} cy={sunLift} r={120} fill="#FFE066" stroke={OUTLINE} strokeWidth={6} />

      <JungleLayer yBase={1110} color="#2B9348" highlightColor="#80B918" height={420} trees={8} />

      {/* Warm sandy riverbank + river */}
      <rect x={-40} y={1360} width={1160} height={600} fill="#E9C46A" stroke={OUTLINE} strokeWidth={7} />
      <path d="M -40 1600 Q 420 1540 1120 1640 L 1120 2020 L -40 2020 Z" fill="#2A9D8F" stroke={OUTLINE} strokeWidth={7} />
      <RiverRipples yStart={1640} height={280} frame={frame} />

      {/* Wooden palm-roofed hut */}
      <g transform="translate(760, 1260)">
        {/* Stilts */}
        <rect x={-135} y={85} width={22} height={110} fill="#6F4E37" stroke={OUTLINE} strokeWidth={5} />
        <rect x={115} y={85} width={22} height={110} fill="#6F4E37" stroke={OUTLINE} strokeWidth={5} />
        {/* Walls */}
        <rect x={-150} y={-85} width={300} height={175} fill="#D4A373" stroke={OUTLINE} strokeWidth={6} />
        {/* Doorway */}
        <rect x={-42} y={-20} width={84} height={110} rx={10} fill="#5C4033" stroke={OUTLINE} strokeWidth={5} />
        {/* Thatched roof */}
        <polygon points="-195,-75 0,-215 195,-75" fill="#E9B44C" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
        <line x1={-110} y1={-75} x2={-30} y2={-190} stroke="#B88326" strokeWidth={5} />
        <line x1={110} y1={-75} x2={30} y2={-190} stroke="#B88326" strokeWidth={5} />
      </g>

      {/* Wooden canoe tied by the shore */}
      <g transform={`translate(710, ${1660 + Math.sin(frame * 0.16) * 8})`}>
        <path
          d="M -185 -18 Q -150 58 0 60 Q 150 58 185 -18 Q 0 12 -185 -18 Z"
          fill="#8C4A27"
          stroke={OUTLINE}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <rect x={-95} y={-10} width={190} height={16} rx={5} fill="#B06B3E" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Relieved Juliane approaching */}
      <CartoonCharacter
        x={approachX}
        y={1315}
        scale={2.05}
        pose="walking"
        expression="relieved"
        variant="juliane"
        hasBandage
        hasSling
        missingOneShoe
        frame={frame}
        fps={fps}
      />
      <AmbientParticles variant="light_motes" frame={frame} count={14} color="#FFF1B0" opacity={0.8} />
    </svg>
  );
};

/** Scene 13: Rescued by friendly stunned local fishermen */
const FishermenRescueScene: React.FC<SceneProps> = ({frame, fps, durationInFrames}) => {
  const cloudDrift = interpolate(frame, [0, durationInFrames], [0, 52]);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s13" topColor="#2EC4B6" midColor="#8BE0F0" bottomColor="#FFF3B0" />
      <CartoonCloud x={210 + cloudDrift * 0.7} y={620} scale={1.15} />
      <CartoonCloud x={860 - cloudDrift * 0.6} y={560} scale={1.3} />

      <JungleLayer yBase={1050} color="#2B9348" highlightColor="#74C69D" height={450} trees={8} />

      {/* Sunny bank & river */}
      <rect x={-40} y={1390} width={1160} height={580} fill="#E9C46A" stroke={OUTLINE} strokeWidth={7} />
      <rect x={-40} y={1660} width={1160} height={320} fill="#1CA3C8" stroke={OUTLINE} strokeWidth={7} />
      <RiverRipples yStart={1680} height={240} frame={frame} />

      {/* Friendly Fisherman A */}
      <CartoonCharacter
        x={235}
        y={1285}
        scale={2.0}
        pose="waving"
        expression="smiling"
        variant="fishermanA"
        blinkOffset={18}
        frame={frame}
        fps={fps}
      />

      {/* Friendly Fisherman B */}
      <CartoonCharacter
        x={845}
        y={1285}
        scale={2.0}
        flipX
        pose="waving"
        expression="smiling"
        variant="fishermanB"
        blinkOffset={42}
        frame={frame}
        fps={fps}
      />

      {/* Juliane smiling relieved in center */}
      <CartoonCharacter
        x={540}
        y={1295}
        scale={2.1}
        pose="standing"
        expression="relieved"
        variant="juliane"
        hasBandage
        hasSling
        frame={frame}
        fps={fps}
      />

      {/* Sparkle hearts/joy pops */}
      {[-130, 0, 130].map((dx, i) => (
        <polygon
          key={i}
          transform={`translate(${540 + dx}, ${975 + Math.sin(frame * 0.25 + i) * 14})`}
          points="0,-24 7,-7 24,-7 10,4 15,21 0,10 -15,21 -10,4 -24,-7 -7,-7"
          fill="#FFD60A"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      ))}
      <AmbientParticles variant="light_motes" frame={frame} count={16} color="#FFF9C4" opacity={0.85} />
    </svg>
  );
};

/** Scene 14: Heroic finale — sole survivor 1 / 92 */
const FinaleSurvivorScene: React.FC<SceneProps> = ({frame, fps}) => {
  const medalPop = spring({frame, fps, config: {damping: 10, stiffness: 120}});
  const medalFloat = Math.sin(frame * 0.1) * 7;

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <SkyBackdrop id="sky-s14" topColor="#1D3557" midColor="#457B9D" bottomColor="#F4A261" />
      <SunRays cx={540} cy={1120} frame={frame} color="#FFE066" opacity={0.34} />

      {/* Majestic Peruvian Andes peaks */}
      <polygon points="-80,1480 260,960 600,1480" fill="#455E7A" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="180,1080 260,960 340,1080 295,1055 260,1088 222,1055" fill="#F1FAEE" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
      <polygon points="480,1480 820,900 1160,1480" fill="#354F6B" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="732,1040 820,900 908,1040 860,1012 820,1048 776,1012" fill="#F1FAEE" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />

      <JungleLayer yBase={1360} color="#2A9D5F" highlightColor="#52B788" height={600} trees={8} />

      {/* Heroic celebrating Juliane */}
      <CartoonCharacter
        x={540}
        y={1315}
        scale={2.25}
        pose="celebrating"
        expression="relieved"
        variant="juliane"
        hasGlasses
        frame={frame}
        fps={fps}
      />

      {/* Big cartoon stat card: 1 / 92 */}
      <g transform={`translate(540, ${860 + medalFloat}) scale(${medalPop})`}>
        <rect x={-230} y={-95} width={460} height={190} rx={36} fill="#141414" transform="translate(10, 10)" />
        <rect x={-230} y={-95} width={460} height={190} rx={36} fill="#FFD60A" stroke={OUTLINE} strokeWidth={8} />
        <text
          x={0}
          y={12}
          textAnchor="middle"
          fontSize={106}
          fontWeight={900}
          fill="#141414"
          fontFamily="sans-serif"
        >
          1 / 92
        </text>
        <text
          x={0}
          y={66}
          textAnchor="middle"
          fontSize={34}
          fontWeight={800}
          fill="#1D3557"
          fontFamily="sans-serif"
          letterSpacing={2}
        >
          ÚNICA SOBREVIVIENTE
        </text>
      </g>
      <AmbientParticles variant="light_motes" frame={frame} count={20} color="#FFE66D" opacity={0.9} />
    </svg>
  );
};

export function getSceneCameraMood(sceneType: SceneType): CameraMood {
  switch (sceneType) {
    case 'plane_lightning':
    case 'treetop_impact':
      return 'impact';
    case 'storm_fall':
    case 'spinning_cabin':
    case 'abyss_descent':
    case 'caiman_river':
    case 'night_storm_jungle':
      return 'tension';
    case 'canoe_hut':
    case 'fishermen_rescue':
    case 'finale_survivor':
      return 'triumph';
    default:
      return 'calm';
  }
}

export const SceneRenderer: React.FC<{
  sceneType: SceneType;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({sceneType, frame, fps, durationInFrames}) => {
  switch (sceneType) {
    case 'storm_fall':
      return <StormFallScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'plane_lightning':
      return <PlaneLightningScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'spinning_cabin':
      return <SpinningCabinScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'abyss_descent':
      return <AbyssDescentScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'treetop_impact':
      return <TreetopImpactScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'jungle_wakeup':
      return <JungleWakeupScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'one_sandal':
      return <OneSandalScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'father_flashback':
      return <FatherFlashbackScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'stream_walk':
      return <StreamWalkScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'caiman_river':
      return <CaimanRiverScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'night_storm_jungle':
      return <NightStormJungleScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'canoe_hut':
      return <CanoeHutScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'fishermen_rescue':
      return <FishermenRescueScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    case 'finale_survivor':
      return <FinaleSurvivorScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
    default:
      return <StormFallScene frame={frame} fps={fps} durationInFrames={durationInFrames} />;
  }
};
