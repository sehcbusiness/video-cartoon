import React from 'react';
import {interpolate, spring} from 'remotion';
import type {CameraMood, SceneType} from '../types';
import {
  AirportRunway,
  AmbientDust,
  AnalogClock,
  BlueprintGrid,
  CashBundle,
  CitySkyline,
  FlyingBills,
  NoirBackdrop,
  OUTLINE,
  RotaryPhone,
  SpeedLines,
  SpotlightCone,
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
      x={-220}
      y={-42}
      width={440}
      height={84}
      rx={12}
      fill="rgba(11, 19, 43, 0.85)"
      stroke={color}
      strokeWidth={9}
    />
    <text
      x={0}
      y={14}
      textAnchor="middle"
      fill={color}
      fontSize={44}
      fontWeight={900}
      letterSpacing={3}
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
        <polygon points="210,12 620,-75 620,125 210,62" fill="#FDE68A" opacity={0.28} />
      )}
      <path
        d="M -210 68 L -210 -78 Q -210 -106 -180 -106 L 88 -106 L 165 -36 L 208 -20 Q 222 -12 222 10 L 222 68 Z"
        fill={color}
        stroke={OUTLINE}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Side stripe */}
      <rect x={-196} y={6} width={402} height={14} fill="#334155" opacity={0.65} />
      {/* Window */}
      <polygon points="78,-90 144,-32 78,-32" fill="#60A5FA" opacity={0.75} stroke={OUTLINE} strokeWidth={5} />
      {/* Headlight */}
      <rect x={208} y={14} width={16} height={24} rx={4} fill="#FEF08A" stroke={OUTLINE} strokeWidth={3} />
      {/* Wheels */}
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

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  sceneType,
  frame,
  fps,
  durationInFrames,
}) => {
  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = Math.min(1, Math.max(0, frame / safeDur));

  switch (sceneType) {
    /* 1. HOOK: 04:00 AM JFK + $6M GONE (mirrors loop_bridge!) */
    case 'airport_clock': {
      const stampSpring = spring({frame: Math.max(0, frame - 12), fps, config: {damping: 10, stiffness: 220}});
      const minAngle = interpolate(progress, [0, 1], [-18, 0]);
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-airport-clock" topColor="#060B1E" midColor="#122147" bottomColor="#1C2541" />
          <CitySkyline yBase={940} fill="#091022" windowColor="#FFB703" />
          <AirportRunway yHorizon={940} frame={frame} />
          <SpotlightCone cx={540} topY={140} bottomWidth={780} bottomY={1200} color="#FFD60A" opacity={0.11} />
          <FlyingBills frame={frame} count={14} speed={1.15} opacity={0.8} />
          <AnalogClock
            x={540}
            y={590}
            radius={188}
            hourAngle={120}
            minuteAngle={minAngle}
            accent="#E63946"
            label="04:00 AM"
          />
          <g opacity={Math.min(1, stampSpring)}>
            <ComicStamp
              x={540}
              y={945}
              text="$6,000,000 ROBADOS"
              color="#E63946"
              rotation={-5}
              scale={0.7 + 0.3 * stampSpring}
            />
          </g>
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }

    /* 2. HOOK: 03:00 AM ROTARY PHONE CALL */
    case 'phone_call': {
      const ringOn = (frame % 26) < 16;
      const shake = ringOn ? Math.sin(frame * 1.9) * 8 : 0;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-phone" topColor="#080E21" midColor="#161F3E" bottomColor="#2A1120" />
          <BlueprintGrid opacity={0.09} color="#E63946" />
          <SpotlightCone cx={540} topY={100} bottomWidth={720} bottomY={1220} color="#FFD60A" opacity={0.14} />
          {/* Wooden table edge */}
          <rect x={-100} y={890} width={1280} height={1100} fill="#1E1519" stroke={OUTLINE} strokeWidth={7} />
          {/* Glowing clock behind phone */}
          <g opacity={0.35}>
            <AnalogClock x={540} y={445} radius={130} hourAngle={90} minuteAngle={0} accent="#FFD60A" glow={false} />
          </g>
          <RotaryPhone x={540} y={760} scale={1.38} shake={shake} ringFrame={frame} />
          <ComicStamp x={540} y={1025} text="LLAMADA · 03:00 AM" color="#FFD60A" rotation={2} scale={0.92} />
          <AmbientDust frame={frame} color="#FCA5A5" />
        </SvgCanvas>
      );
    }

    /* 3. BUILDING 261 JFK BLUEPRINT */
    case 'vault_blueprint': {
      const routeDash = -frame * 6;
      const pulseR = 26 + Math.sin(frame * 0.25) * 10;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-bp" topColor="#08203E" midColor="#0B2E59" bottomColor="#06162D" />
          <BlueprintGrid opacity={0.28} color="#60A5FA" />
          {/* Building 261 schematic box */}
          <g transform="translate(540, 690)">
            <rect x={-370} y={-270} width={740} height={540} rx={16} fill="rgba(15, 23, 42, 0.55)" stroke="#93C5FD" strokeWidth={8} />
            {/* Interior walls */}
            <line x1={-110} y1={-270} x2={-110} y2={80} stroke="#60A5FA" strokeWidth={6} />
            <line x1={110} y1={-80} x2={370} y2={-80} stroke="#60A5FA" strokeWidth={6} />
            <line x1={-370} y1={110} x2={-60} y2={110} stroke="#60A5FA" strokeWidth={6} />
            {/* Vault room */}
            <rect x={140} y={-230} width={190} height={125} rx={10} fill="rgba(16, 185, 129, 0.22)" stroke="#10B981" strokeWidth={7} />
            <text x={235} y={-158} textAnchor="middle" fill="#6EE7B7" fontSize={34} fontWeight={900} fontFamily="Montserrat, sans-serif">
              BÓVEDA
            </text>
            {/* Route line */}
            <path
              d="M -320 205 L -160 205 L -160 40 L 60 40 L 60 -168 L 136 -168"
              fill="none"
              stroke="#FFD60A"
              strokeWidth={10}
              strokeDasharray="24 16"
              strokeDashoffset={routeDash}
              strokeLinecap="round"
            />
            {/* Target crosshair */}
            <circle cx={235} cy={-168} r={pulseR} fill="none" stroke="#E63946" strokeWidth={6} />
            <circle cx={235} cy={-168} r={8} fill="#E63946" />
            {/* Cargo plane silhouette */}
            <g transform={`translate(${-240 + progress * 95}, -170) scale(0.9)`}>
              <path
                d="M -85 0 L 40 -14 L 85 0 L 40 14 Z M -10 -12 L -35 -68 L 2 -68 L 28 -12 Z M -10 12 L -35 68 L 2 68 L 28 12 Z"
                fill="#E0F2FE"
                stroke={OUTLINE}
                strokeWidth={4}
              />
            </g>
            <text x={0} y={240} textAnchor="middle" fill="#BAE6FD" fontSize={32} fontWeight={800} letterSpacing={4} fontFamily="Montserrat, sans-serif">
              LUFTHANSA · JFK 1978
            </text>
          </g>
        </SvgCanvas>
      );
    }

    /* 4. CREW PLANNING: BURKE & DESIMONE */
    case 'crew_planning': {
      const lampSwing = Math.sin(frame * 0.09) * 8;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-crew" topColor="#10131C" midColor="#1F1926" bottomColor="#0C0F16" />
          {/* Swinging bar lamp */}
          <g transform={`translate(540, 220) rotate(${lampSwing})`}>
            <line x1={0} y1={-120} x2={0} y2={80} stroke="#475569" strokeWidth={6} />
            <polygon points="-58,120 58,120 26,78 -26,78" fill="#334155" stroke={OUTLINE} strokeWidth={6} />
            <polygon points="-55,120 55,120 390,940 -390,940" fill="#FDE68A" opacity={0.14} />
          </g>
          {/* Characters behind table */}
          <CartoonCharacter
            x={320}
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
          {/* Planning table with blueprint */}
          <rect x={80} y={880} width={920} height={190} rx={14} fill="#3F271B" stroke={OUTLINE} strokeWidth={8} />
          <polygon points="280,880 800,880 860,960 220,960" fill="#1D4ED8" stroke={OUTLINE} strokeWidth={6} />
          <line x1={310} y1={915} x2={760} y2={915} stroke="#93C5FD" strokeWidth={4} strokeDasharray="14 10" />
          <AmbientDust frame={frame} />
        </SvgCanvas>
      );
    }

    /* 5. INSIDER MAN: KEYCARD & VAULT CODE */
    case 'inside_man': {
      const dialRot = frame * 3.5;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-insider" topColor="#0B192C" midColor="#102A43" bottomColor="#091522" />
          <BlueprintGrid opacity={0.14} color="#10B981" />
          {/* Giant glowing dial backdrop */}
          <g transform={`translate(730, 560) rotate(${dialRot})`} opacity={0.28}>
            <circle cx={0} cy={0} r={220} fill="none" stroke="#10B981" strokeWidth={18} strokeDasharray="36 22" />
            <circle cx={0} cy={0} r={160} fill="none" stroke="#FFD60A" strokeWidth={10} />
          </g>
          <CartoonCharacter
            x={365}
            y={795}
            scale={1.58}
            variant="insider"
            pose="standing"
            expression="nervous"
            frame={frame}
            fps={fps}
          />
          {/* Floating keycard & code slip */}
          <g transform={`translate(745, ${630 + Math.sin(frame * 0.14) * 14}) rotate(-6)`}>
            <rect x={-145} y={-95} width={290} height={190} rx={18} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={8} />
            <rect x={-145} y={-55} width={290} height={40} fill="#10B981" stroke={OUTLINE} strokeWidth={4} />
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

    /* 6. BLACK CARGO VAN APPROACHING JFK */
    case 'cargo_truck': {
      const vanX = interpolate(progress, [0, 1], [-120, 495]);
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-van" topColor="#050814" midColor="#101B38" bottomColor="#1A243D" />
          <CitySkyline yBase={910} fill="#080E1E" windowColor="#FFB703" offsetX={-progress * 65} />
          <AirportRunway yHorizon={910} frame={frame} />
          {/* Warehouse silhouette */}
          <rect x={680} y={620} width={380} height={290} fill="#1E293B" stroke={OUTLINE} strokeWidth={7} />
          <rect x={730} y={710} width={240} height={200} fill="#0F172A" stroke={OUTLINE} strokeWidth={6} />
          <text x={850} y={680} textAnchor="middle" fill="#FFD60A" fontSize={36} fontWeight={900} fontFamily="Montserrat, sans-serif">
            EDIF. 261
          </text>
          <CargoVan x={vanX} y={885} scale={1.18} frame={frame} />
          <AmbientDust frame={frame} color="#E2E8F0" />
        </SvgCanvas>
      );
    }

    /* 7. MASKED BREACH */
    case 'masked_breach': {
      const sweep = Math.sin(frame * 0.08) * 140;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-breach" topColor="#0D111D" midColor="#1E2235" bottomColor="#0B0D14" />
          {/* Concrete warehouse wall */}
          <rect x={-60} y={240} width={1200} height={740} fill="#1E293B" stroke={OUTLINE} strokeWidth={6} />
          {/* Half-open shutter door */}
          <rect x={280} y={400} width={520} height={580} fill="#090D16" stroke={OUTLINE} strokeWidth={8} />
          <rect x={280} y={400} width={520} height={190} fill="#334155" stroke={OUTLINE} strokeWidth={7} />
          {[440, 485, 530, 575].map((ly) => (
            <line key={ly} x1={290} y1={ly} x2={790} y2={ly} stroke={OUTLINE} strokeWidth={4} />
          ))}
          <SpotlightCone cx={540 + sweep} topY={120} bottomWidth={520} bottomY={1180} color="#E63946" opacity={0.14} />
          {/* Masked crew sneaking */}
          <CartoonCharacter
            x={375 + progress * 40}
            y={825}
            scale={1.48}
            variant="masked"
            pose="sneaking"
            expression="focused"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={690 - progress * 25}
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

    /* 8. VAULT DOORS OPENING — ZERO SHOTS FIRED */
    case 'vault_doors': {
      const wheelRot = interpolate(progress, [0, 0.7], [0, 270], {extrapolateRight: 'clamp'});
      const openFactor = spring({
        frame: Math.max(0, frame - Math.round(durationInFrames * 0.42)),
        fps,
        config: {damping: 14, stiffness: 110},
      });
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-vault" topColor="#0A1628" midColor="#112240" bottomColor="#06101E" />
          {/* Glowing emerald/gold interior */}
          <circle cx={540} cy={690} r={255 + openFactor * 70} fill="#10B981" opacity={0.22 + openFactor * 0.35} />
          <circle cx={540} cy={690} r={230} fill="#047857" stroke={OUTLINE} strokeWidth={10} />
          {/* Stacks peeking inside */}
          <CashBundle x={470} y={760} scale={1.15} />
          <CashBundle x={610} y={760} scale={1.15} />
          <CashBundle x={540} y={695} scale={1.18} />
          {/* Swinging heavy door */}
          <g transform={`translate(${540 - openFactor * 165}, 690) scale(${1 - openFactor * 0.45}, 1)`}>
            <circle cx={0} cy={0} r={230} fill="#64748B" stroke={OUTLINE} strokeWidth={10} />
            <circle cx={0} cy={0} r={190} fill="#475569" stroke={OUTLINE} strokeWidth={6} />
            {/* Rotating locking wheel */}
            <g transform={`rotate(${wheelRot})`}>
              <circle cx={0} cy={0} r={96} fill="none" stroke="#CBD5E1" strokeWidth={18} />
              {[0, 60, 120].map((ang) => (
                <line
                  key={ang}
                  x1={0}
                  y1={-96}
                  x2={0}
                  y2={96}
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

    /* 9. GUARDS TIED + HEARTBEAT ECG */
    case 'guards_tied': {
      const beatX = (frame * 11) % 1080;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-tied" topColor="#111827" midColor="#1F2937" bottomColor="#0B0F19" />
          {/* Cold tiled floor */}
          <rect x={-60} y={760} width={1200} height={1200} fill="#1E293B" stroke={OUTLINE} strokeWidth={6} />
          {Array.from({length: 8}).map((_, i) => (
            <line key={i} x1={i * 150} y1={760} x2={i * 210 - 220} y2={1350} stroke="#0F172A" strokeWidth={4} />
          ))}
          {/* Pulsing heartbeat ECG wave */}
          <path
            d="M 0 470 L 220 470 L 255 410 L 290 545 L 330 350 L 365 560 L 405 470 L 620 470 L 655 420 L 690 535 L 725 365 L 765 545 L 800 470 L 1080 470"
            fill="none"
            stroke="#E63946"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.78}
          />
          <circle cx={beatX} cy={470} r={14} fill="#FFD60A" opacity={0.85} />
          {/* Guards tied */}
          <CartoonCharacter
            x={380}
            y={875}
            scale={1.32}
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
            scale={1.26}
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

    /* 10. TOWERS OF CASH CRATES */
    case 'cash_stacks': {
      const pop = spring({frame, fps, config: {damping: 11, stiffness: 180}});
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-cash" topColor="#052E16" midColor="#065F46" bottomColor="#022C22" />
          <FlyingBills frame={frame} count={18} speed={1.2} />
          <SpotlightCone cx={540} topY={80} bottomWidth={820} bottomY={1200} color="#FDE047" opacity={0.14} />
          <g transform={`translate(540, 810) scale(${0.85 + 0.15 * pop})`}>
            {/* Bottom pyramid */}
            {[-230, -110, 10, 130, 250].map((cx, i) => (
              <CashBundle key={`b1-${i}`} x={cx} y={140} scale={1.28} rotation={(i % 2 ? 2 : -2)} />
            ))}
            {[-170, -50, 70, 190].map((cx, i) => (
              <CashBundle key={`b2-${i}`} x={cx} y={55} scale={1.25} rotation={(i % 2 ? -2 : 2)} />
            ))}
            {[-110, 10, 130].map((cx, i) => (
              <CashBundle key={`b3-${i}`} x={cx} y={-30} scale={1.22} />
            ))}
            {[-50, 70].map((cx, i) => (
              <CashBundle key={`b4-${i}`} x={cx} y={-115} scale={1.2} />
            ))}
            <CashBundle x={10} y={-200} scale={1.22} rotation={-3} />
          </g>
          <ComicStamp x={540} y={425} text="$6,000,000" color="#FFD60A" rotation={2} scale={1.08} />
        </SvgCanvas>
      );
    }

    /* 11. SILENT ESCAPE IN 64 MINUTES */
    case 'silent_escape': {
      const roadX = -frame * 14;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-escape" topColor="#050814" midColor="#111C38" bottomColor="#1E293B" />
          <SpeedLines frame={frame} color="rgba(253, 224, 71, 0.28)" count={16} />
          {/* Highway */}
          <rect x={-120} y={845} width={1320} height={1100} fill="#141926" stroke={OUTLINE} strokeWidth={7} />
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
            x={540}
            y={485}
            radius={122}
            hourAngle={115}
            minuteAngle={progress * 360}
            accent="#FFD60A"
            label="64 MIN"
          />
          <CargoVan x={470 + Math.sin(frame * 0.2) * 28} y={830} scale={1.3} frame={frame} />
        </SvgCanvas>
      );
    }

    /* 12. MORNING ALARM & POLICE LIGHTS */
    case 'morning_alarm': {
      const strobe = Math.floor(frame / 6) % 2 === 0;
      const bellShake = Math.sin(frame * 1.6) * 14;
      return (
        <SvgCanvas>
          <NoirBackdrop
            id="bg-alarm"
            topColor={strobe ? '#450A0A' : '#0B1D47'}
            midColor="#1F2937"
            bottomColor="#0F172A"
          />
          <circle cx={240} cy={380} r={340} fill="#E63946" opacity={strobe ? 0.35 : 0.08} />
          <circle cx={840} cy={380} r={340} fill="#3B82F6" opacity={strobe ? 0.08 : 0.35} />
          {/* Empty dark vault mouth */}
          <circle cx={540} cy={790} r={220} fill="#05070D" stroke="#64748B" strokeWidth={18} />
          <text x={540} y={808} textAnchor="middle" fill="#64748B" fontSize={44} fontWeight={900} fontFamily="Montserrat, sans-serif">
            VACÍA
          </text>
          {/* Ringing alarm bell */}
          <g transform={`translate(540, 445) rotate(${bellShake})`}>
            <circle cx={0} cy={0} r={88} fill="#E63946" stroke={OUTLINE} strokeWidth={9} />
            <circle cx={0} cy={0} r={26} fill="#FFD60A" stroke={OUTLINE} strokeWidth={6} />
            <line x1={-125} y1={-40} x2={-165} y2={-65} stroke="#FFD60A" strokeWidth={10} strokeLinecap="round" />
            <line x1={125} y1={-40} x2={165} y2={-65} stroke="#FFD60A" strokeWidth={10} strokeLinecap="round" />
          </g>
          <ComicStamp x={540} y={1045} text="ALARMA · AMANECER" color="#FFD60A" rotation={-4} scale={0.92} />
        </SvgCanvas>
      );
    }

    /* 13. EVIDENCE CORKBOARD */
    case 'evidence_board': {
      const stringDraw = spring({frame, fps, config: {damping: 18, stiffness: 90}});
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-board" topColor="#451A03" midColor="#78350F" bottomColor="#361402" />
          <rect x={60} y={240} width={960} height={860} rx={22} fill="#92400E" stroke="#1E140B" strokeWidth={18} />
          {/* Red yarn connections */}
          <g stroke="#E63946" strokeWidth={7} opacity={stringDraw}>
            <line x1={270} y1={450} x2={540} y2={680} />
            <line x1={810} y1={460} x2={540} y2={680} />
            <line x1={270} y1={450} x2={810} y2={460} />
            <line x1={540} y1={680} x2={310} y2={890} />
            <line x1={540} y1={680} x2={790} y2={890} />
          </g>
          {/* Polaroids */}
          {[
            {x: 270, y: 450, r: -6, label: 'BURKE'},
            {x: 810, y: 460, r: 7, label: 'DESIMONE'},
            {x: 540, y: 680, r: -2, label: 'JFK 261'},
            {x: 310, y: 890, r: 5, label: 'SILENCIO'},
            {x: 790, y: 890, r: -5, label: '$6M'},
          ].map((card, idx) => (
            <g key={idx} transform={`translate(${card.x}, ${card.y}) rotate(${card.r})`}>
              <rect x={-105} y={-80} width={210} height={170} rx={6} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={6} />
              <rect x={-88} y={-64} width={176} height={105} fill={idx === 4 ? '#047857' : '#1E293B'} />
              <circle cx={0} cy={-78} r={11} fill="#E63946" stroke={OUTLINE} strokeWidth={3} />
              <text x={0} y={70} textAnchor="middle" fill={OUTLINE} fontSize={26} fontWeight={900} fontFamily="Montserrat, sans-serif">
                {card.label}
              </text>
            </g>
          ))}
        </SvgCanvas>
      );
    }

    /* 14. LUXURY CARS — FATAL MISTAKE */
    case 'luxury_cars': {
      const carX = interpolate(progress, [0, 1], [-180, 560]);
      const sparkle = 0.6 + 0.4 * Math.sin(frame * 0.35);
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-lux" topColor="#1A0B2E" midColor="#3B0764" bottomColor="#111827" />
          <CitySkyline yBase={910} fill="#140924" windowColor="#F472B6" />
          <rect x={-100} y={910} width={1280} height={1060} fill="#18181B" stroke={OUTLINE} strokeWidth={7} />
          {/* Neon bar sign */}
          <g transform="translate(800, 460)">
            <rect x={-165} y={-60} width={330} height={120} rx={16} fill="#1E1B4B" stroke="#F472B6" strokeWidth={8} />
            <text x={0} y={16} textAnchor="middle" fill="#FDE047" fontSize={44} fontWeight={900} fontFamily="Montserrat, sans-serif">
              LOUNGE
            </text>
          </g>
          {/* Flashy pink/red luxury coupe */}
          <g transform={`translate(${carX}, 875)`}>
            <polygon points="220,16 540,-52 540,95 220,58" fill="#FEF08A" opacity={0.32} />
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
            {/* Glint star */}
            <polygon
              points="18,-120 30,-86 64,-74 30,-62 18,-28 6,-62 -28,-74 6,-86"
              fill="#FFFFFF"
              opacity={sparkle}
            />
          </g>
        </SvgCanvas>
      );
    }

    /* 15. RECKLESS SPENDING + TARGET CROSSHAIR */
    case 'reckless_spending': {
      const targetScale = interpolate(progress, [0, 1], [1.45, 0.92]);
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-spend" topColor="#1E1B4B" midColor="#4C1D95" bottomColor="#111827" />
          <FlyingBills frame={frame} count={20} speed={1.35} />
          <CartoonCharacter
            x={335}
            y={825}
            scale={1.45}
            variant="desimone"
            pose="celebrating"
            expression="smirk"
            frame={frame}
            fps={fps}
          />
          <CartoonCharacter
            x={735}
            y={835}
            scale={1.42}
            flipX
            variant="burke"
            pose="celebrating"
            expression="speaking"
            frame={frame + 10}
            fps={fps}
          />
          {/* Giant closing target crosshair */}
          <g transform={`translate(540, 690) scale(${targetScale})`} opacity={0.9}>
            <circle cx={0} cy={0} r={250} fill="none" stroke="#E63946" strokeWidth={14} />
            <circle cx={0} cy={0} r={145} fill="none" stroke="#E63946" strokeWidth={9} />
            <line x1={-310} y1={0} x2={310} y2={0} stroke="#E63946" strokeWidth={8} />
            <line x1={0} y1={-310} x2={0} y2={310} stroke="#E63946" strokeWidth={8} />
          </g>
        </SvgCanvas>
      );
    }

    /* 16. FBI SURVEILLANCE */
    case 'fbi_surveillance': {
      const reelRot = frame * 5;
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-fbi" topColor="#051320" midColor="#0A2538" bottomColor="#030B12" />
          <BlueprintGrid opacity={0.18} color="#34D399" />
          {/* Tape recorder reels */}
          <g transform="translate(540, 460)">
            <rect x={-260} y={-110} width={520} height={220} rx={22} fill="#1E293B" stroke={OUTLINE} strokeWidth={8} />
            {[-120, 120].map((rx, idx) => (
              <g key={idx} transform={`translate(${rx}, 0) rotate(${reelRot})`}>
                <circle cx={0} cy={0} r={76} fill="#0F172A" stroke="#94A3B8" strokeWidth={6} />
                <line x1={-60} y1={0} x2={60} y2={0} stroke="#94A3B8" strokeWidth={8} />
                <line x1={0} y1={-60} x2={0} y2={60} stroke="#94A3B8" strokeWidth={8} />
                <circle cx={0} cy={0} r={18} fill="#E63946" />
              </g>
            ))}
          </g>
          {/* Audio waveform */}
          <g transform="translate(180, 650)">
            {Array.from({length: 24}).map((_, i) => {
              const h = 16 + Math.abs(Math.sin(frame * 0.28 + i * 0.65)) * 58;
              return (
                <rect
                  key={i}
                  x={i * 30}
                  y={-h / 2}
                  width={18}
                  height={h}
                  rx={6}
                  fill="#10B981"
                />
              );
            })}
          </g>
          <CartoonCharacter
            x={540}
            y={905}
            scale={1.48}
            variant="agent"
            pose="pointing"
            expression="deadpan"
            frame={frame}
            fps={fps}
          />
        </SvgCanvas>
      );
    }

    /* 17. DOMINO EFFECT COLLAPSE */
    case 'domino_fall': {
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-domino" topColor="#1A0B0E" midColor="#3B0D14" bottomColor="#0F090C" />
          <rect x={-80} y={960} width={1240} height={1000} fill="#18181B" stroke={OUTLINE} strokeWidth={7} />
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
          {/* Shatter cracks */}
          <path d="M 540 280 L 490 420 L 560 470 L 460 620" fill="none" stroke="#F8FAFC" strokeWidth={5} opacity={0.45 * progress} />
          <path d="M 540 280 L 630 410 L 580 510 L 700 610" fill="none" stroke="#F8FAFC" strokeWidth={4} opacity={0.35 * progress} />
        </SvgCanvas>
      );
    }

    /* 18. GOLDEN HANDCUFFS + PRISON BARS */
    case 'golden_handcuffs': {
      const snap = spring({frame: Math.max(0, frame - 16), fps, config: {damping: 9, stiffness: 220}});
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-cuffs" topColor="#0A0A0F" midColor="#1F2433" bottomColor="#090B10" />
          {/* Prison bars shadow */}
          {Array.from({length: 7}).map((_, idx) => (
            <rect
              key={idx}
              x={110 + idx * 140}
              y={-100}
              width={24}
              height={1450}
              fill="#0F172A"
              opacity={0.72}
            />
          ))}
          <SpotlightCone cx={540} topY={100} bottomWidth={740} bottomY={1200} color="#FFD60A" opacity={0.14} />
          {/* Cash underneath */}
          <CashBundle x={540} y={880} scale={2.1} />
          {/* Heavy gold handcuffs snapping */}
          <g transform={`translate(540, ${600 + snap * 55})`}>
            <circle cx={-165 + snap * 24} cy={0} r={118} fill="none" stroke="#FFD60A" strokeWidth={34} />
            <circle cx={-165 + snap * 24} cy={0} r={118} fill="none" stroke={OUTLINE} strokeWidth={7} />
            <circle cx={165 - snap * 24} cy={0} r={118} fill="none" stroke="#FFD60A" strokeWidth={34} />
            <circle cx={165 - snap * 24} cy={0} r={118} fill="none" stroke={OUTLINE} strokeWidth={7} />
            <line x1={-48} y1={0} x2={48} y2={0} stroke="#F59E0B" strokeWidth={24} strokeLinecap="round" />
            <line x1={-48} y1={0} x2={48} y2={0} stroke={OUTLINE} strokeWidth={5} />
          </g>
        </SvgCanvas>
      );
    }

    /* 19. VANISHED CASH IN NIGHT SMOKE */
    case 'vanished_cash': {
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-vanish" topColor="#060B1E" midColor="#0F1C36" bottomColor="#141824" />
          <FlyingBills frame={frame} count={14} speed={0.95} direction="up" opacity={0.62} />
          {/* Open empty crate */}
          <g transform="translate(540, 885)">
            <polygon points="-220,-80 220,-80 260,120 -260,120" fill="#78350F" stroke={OUTLINE} strokeWidth={8} />
            <polygon points="-220,-80 220,-80 180,-150 -180,-150" fill="#1E1B18" stroke={OUTLINE} strokeWidth={7} />
            <line x1={-150} y1={-40} x2={150} y2={80} stroke="#451A03" strokeWidth={6} />
            <line x1={150} y1={-40} x2={-150} y2={80} stroke="#451A03" strokeWidth={6} />
          </g>
          {/* Glowing giant question mark */}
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

    /* 20. SEAMLESS LOOP BRIDGE: 03:00 -> 04:00 AM JFK */
    case 'loop_bridge': {
      const morphToHook = Math.min(1, Math.max(0, (progress - 0.35) / 0.55));
      const hourAngle = interpolate(morphToHook, [0, 1], [90, 120]);
      const minAngle = interpolate(morphToHook, [0, 1], [-360, 0]);
      return (
        <SvgCanvas>
          <NoirBackdrop id="bg-loop" topColor="#060B1E" midColor="#122147" bottomColor="#1C2541" />
          <CitySkyline yBase={940} fill="#091022" windowColor="#FFB703" />
          <AirportRunway yHorizon={940} frame={frame} />
          <SpotlightCone cx={540} topY={140} bottomWidth={780} bottomY={1200} color="#FFD60A" opacity={0.11} />
          <FlyingBills frame={frame} count={14} speed={1.15} opacity={0.8} />
          {/* Phone fades out smoothly into the exact 04:00 AM hook clock */}
          <g opacity={1 - morphToHook}>
            <RotaryPhone x={540} y={760} scale={1.1} shake={Math.sin(frame * 1.8) * 6} ringFrame={frame} />
          </g>
          <g opacity={0.35 + morphToHook * 0.65}>
            <AnalogClock
              x={540}
              y={590}
              radius={188}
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
