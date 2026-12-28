import React from 'react';
import {interpolate, spring} from 'remotion';
import {OUTLINE} from './CartoonBackgrounds';

export type CharacterPose =
  | 'standing'
  | 'walking'
  | 'pointing'
  | 'sneaking'
  | 'tied'
  | 'celebrating'
  | 'phone'
  | 'driving';

export type CharacterExpression =
  | 'smirk'
  | 'shocked'
  | 'nervous'
  | 'focused'
  | 'angry'
  | 'deadpan'
  | 'speaking';

export type CharacterVariant =
  | 'burke'
  | 'desimone'
  | 'insider'
  | 'guard'
  | 'masked'
  | 'agent';

export interface CartoonCharacterProps {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  rotation?: number;
  pose?: CharacterPose;
  expression?: CharacterExpression;
  variant?: CharacterVariant;
  frame: number;
  fps: number;
  blinkOffset?: number;
}

const STROKE = 5;

const VARIANT_STYLES: Record<
  CharacterVariant,
  {
    skin: string;
    hair: string;
    coat: string;
    coatShadow: string;
    shirt: string;
    pants: string;
    shoe: string;
    hasMask?: boolean;
    hasCap?: boolean;
    capColor?: string;
    hasFedora?: boolean;
    hasGlasses?: boolean;
    hasBadge?: boolean;
    hasTie?: boolean;
    tieColor?: string;
  }
> = {
  burke: {
    skin: '#F1C29B',
    hair: '#2B211B',
    coat: '#1E293B',
    coatShadow: '#0F172A',
    shirt: '#F8FAFC',
    pants: '#111827',
    shoe: '#0A0C10',
    hasTie: true,
    tieColor: '#E63946',
  },
  desimone: {
    skin: '#ECC09B',
    hair: '#1A1614',
    coat: '#7F1D1D',
    coatShadow: '#450A0A',
    shirt: '#111827',
    pants: '#1F2937',
    shoe: '#0F1117',
  },
  insider: {
    skin: '#F2C7A5',
    hair: '#5A4634',
    coat: '#1D4ED8',
    coatShadow: '#1E3A8A',
    shirt: '#E2E8F0',
    pants: '#1E293B',
    shoe: '#111827',
    hasBadge: true,
    hasTie: true,
    tieColor: '#FFD60A',
  },
  guard: {
    skin: '#D69E76',
    hair: '#1E1B18',
    coat: '#334155',
    coatShadow: '#1E293B',
    shirt: '#94A3B8',
    pants: '#0F172A',
    shoe: '#111827',
    hasCap: true,
    capColor: '#1E3A8A',
    hasBadge: true,
  },
  masked: {
    skin: '#F1C29B',
    hair: '#0F1117',
    coat: '#18181B',
    coatShadow: '#09090B',
    shirt: '#27272A',
    pants: '#18181B',
    shoe: '#09090B',
    hasMask: true,
  },
  agent: {
    skin: '#E6B48F',
    hair: '#27201B',
    coat: '#785A3D',
    coatShadow: '#57402A',
    shirt: '#F8FAFC',
    pants: '#1E293B',
    shoe: '#0F1117',
    hasFedora: true,
    hasGlasses: true,
    hasTie: true,
    tieColor: '#0F172A',
  },
};

export const CartoonCharacter: React.FC<CartoonCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rotation = 0,
  pose = 'standing',
  expression = 'focused',
  variant = 'burke',
  frame,
  fps,
  blinkOffset = 0,
}) => {
  const s = VARIANT_STYLES[variant];
  const entry = spring({frame, fps, config: {damping: 13, stiffness: 150}});
  const blinkCycle = (frame + blinkOffset) % 92;
  const isBlinking = expression !== 'shocked' && blinkCycle >= 84 && blinkCycle <= 89;

  const breath = Math.sin(frame * 0.13) * 3;
  let leftArm = 16;
  let rightArm = -16;
  let leftLeg = 4;
  let rightLeg = -4;
  let bob = breath;
  let lean = 0;
  let headTilt = Math.sin(frame * 0.08) * 2.5;

  if (pose === 'walking') {
    const stride = Math.sin(frame * 0.24);
    leftLeg = stride * 26;
    rightLeg = -stride * 26;
    leftArm = -stride * 28;
    rightArm = stride * 28;
    bob = Math.abs(Math.cos(frame * 0.24)) * -8;
    lean = 4;
  } else if (pose === 'sneaking') {
    const stride = Math.sin(frame * 0.22);
    leftLeg = stride * 20;
    rightLeg = -stride * 20;
    leftArm = -38 + stride * 12;
    rightArm = 38 - stride * 12;
    bob = 14 + Math.abs(stride) * -6;
    lean = 14;
    headTilt = 6;
  } else if (pose === 'pointing') {
    rightArm = -98 + Math.sin(frame * 0.16) * 5;
    leftArm = 18;
    headTilt = interpolate(entry, [0, 1], [-6, 2]);
  } else if (pose === 'celebrating') {
    leftArm = -132 + Math.sin(frame * 0.25) * 10;
    rightArm = 132 - Math.sin(frame * 0.25) * 10;
    bob = Math.abs(Math.sin(frame * 0.22)) * -14;
  } else if (pose === 'phone') {
    rightArm = -112;
    leftArm = 24;
    headTilt = -9 + Math.sin(frame * 0.15) * 3;
  } else if (pose === 'tied') {
    leftArm = 10;
    rightArm = -10;
    bob = Math.sin(frame * 0.32) * 2.2;
    lean = 22;
    headTilt = Math.sin(frame * 0.28) * 5;
  } else if (pose === 'driving') {
    leftArm = -62;
    rightArm = -56;
    lean = 6;
  }

  const eyeY = -124;
  const mouthTalk = Math.abs(Math.sin(frame * 0.42)) * 8;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <g transform={`translate(0, ${bob}) rotate(${lean})`}>
        {/* Back leg */}
        <g transform={`translate(16, 48) rotate(${rightLeg})`}>
          <rect x={-15} y={0} width={30} height={82} rx={12} fill={s.pants} stroke={OUTLINE} strokeWidth={STROKE} />
          <ellipse cx={6} cy={84} rx={22} ry={11} fill={s.shoe} stroke={OUTLINE} strokeWidth={STROKE} />
        </g>
        {/* Front leg */}
        <g transform={`translate(-16, 48) rotate(${leftLeg})`}>
          <rect x={-15} y={0} width={30} height={82} rx={12} fill={s.pants} stroke={OUTLINE} strokeWidth={STROKE} />
          <ellipse cx={6} cy={84} rx={22} ry={11} fill={s.shoe} stroke={OUTLINE} strokeWidth={STROKE} />
        </g>

        {/* Back arm */}
        <g transform={`translate(42, -56) rotate(${rightArm})`}>
          <rect x={-13} y={0} width={26} height={74} rx={12} fill={s.coatShadow} stroke={OUTLINE} strokeWidth={STROKE} />
          <circle cx={0} cy={78} r={13} fill={s.hasMask ? '#18181B' : s.skin} stroke={OUTLINE} strokeWidth={STROKE} />
        </g>

        {/* Torso / Coat */}
        <path
          d="M -46 -64 Q -46 -78 0 -78 Q 46 -78 46 -64 L 52 54 Q 52 62 40 62 L -40 62 Q -52 62 -52 54 Z"
          fill={s.coat}
          stroke={OUTLINE}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* Shirt V-neck & tie */}
        <polygon points="-16,-76 16,-76 0,-22" fill={s.shirt} stroke={OUTLINE} strokeWidth={3.5} />
        {s.hasTie && (
          <polygon
            points="-5,-68 5,-68 9,-22 0,-10 -9,-22"
            fill={s.tieColor ?? '#E63946'}
            stroke={OUTLINE}
            strokeWidth={3}
          />
        )}
        {/* Lapels */}
        <path d="M -20 -74 L -6 -22 L -36 -38 Z" fill={s.coatShadow} stroke={OUTLINE} strokeWidth={3.5} />
        <path d="M 20 -74 L 6 -22 L 36 -38 Z" fill={s.coatShadow} stroke={OUTLINE} strokeWidth={3.5} />

        {/* ID / Security badge */}
        {s.hasBadge && (
          <g transform="translate(22, -26)">
            <rect x={-12} y={-10} width={24} height={28} rx={4} fill="#F8FAFC" stroke={OUTLINE} strokeWidth={3} />
            <rect x={-7} y={-5} width={14} height={9} fill="#FFD60A" />
            <line x1={-7} y1={10} x2={7} y2={10} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        )}

        {/* Rope when tied */}
        {pose === 'tied' && (
          <g>
            <line x1={-54} y1={-12} x2={54} y2={-6} stroke="#D4A373" strokeWidth={11} strokeLinecap="round" />
            <line x1={-54} y1={8} x2={54} y2={14} stroke="#D4A373" strokeWidth={11} strokeLinecap="round" />
            <line x1={-54} y1={28} x2={54} y2={34} stroke="#C68E57" strokeWidth={11} strokeLinecap="round" />
          </g>
        )}

        {/* Front arm */}
        <g transform={`translate(-42, -56) rotate(${leftArm})`}>
          <rect x={-13} y={0} width={26} height={74} rx={12} fill={s.coat} stroke={OUTLINE} strokeWidth={STROKE} />
          <circle cx={0} cy={78} r={13} fill={s.hasMask ? '#18181B' : s.skin} stroke={OUTLINE} strokeWidth={STROKE} />
        </g>

        {/* Head */}
        <g transform={`translate(0, -82) rotate(${headTilt})`}>
          <circle cx={0} cy={-44} r={46} fill={s.hasMask ? '#18181B' : s.skin} stroke={OUTLINE} strokeWidth={STROKE} />

          {s.hasMask ? (
            <>
              {/* Ski mask eye cutout */}
              <rect x={-28} y={-58} width={56} height={22} rx={10} fill={s.skin} stroke={OUTLINE} strokeWidth={3.5} />
              <circle cx={-12} cy={-47} r={5.5} fill={OUTLINE} />
              <circle cx={12} cy={-47} r={5.5} fill={OUTLINE} />
              <circle cx={-10} cy={-49} r={2} fill="#FFFFFF" />
              <circle cx={14} cy={-49} r={2} fill="#FFFFFF" />
              {/* Mask mouth opening */}
              <ellipse cx={0} cy={-24} rx={12} ry={5} fill="#0F1117" stroke="#27272A" strokeWidth={3} />
            </>
          ) : (
            <>
              {/* Hair */}
              <path
                d="M -46 -46 Q -44 -94 0 -94 Q 44 -94 46 -46 Q 28 -68 0 -64 Q -28 -68 -46 -46 Z"
                fill={s.hair}
                stroke={OUTLINE}
                strokeWidth={STROKE}
              />

              {/* Eyes */}
              {s.hasGlasses ? (
                <g>
                  <rect x={-32} y={eyeY + 68} width={28} height={18} rx={5} fill="#0F172A" stroke={OUTLINE} strokeWidth={4} />
                  <rect x={4} y={eyeY + 68} width={28} height={18} rx={5} fill="#0F172A" stroke={OUTLINE} strokeWidth={4} />
                  <line x1={-4} y1={eyeY + 75} x2={4} y2={eyeY + 75} stroke={OUTLINE} strokeWidth={4} />
                  <line x1={-26} y1={eyeY + 72} x2={-18} y2={eyeY + 80} stroke="#60A5FA" strokeWidth={2.5} opacity={0.7} />
                  <line x1={10} y1={eyeY + 72} x2={18} y2={eyeY + 80} stroke="#60A5FA" strokeWidth={2.5} opacity={0.7} />
                </g>
              ) : isBlinking ? (
                <>
                  <line x1={-20} y1={-46} x2={-6} y2={-46} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                  <line x1={6} y1={-46} x2={20} y2={-46} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx={-14} cy={-46} r={expression === 'shocked' ? 8 : 5.8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
                  <circle cx={-13} cy={-46} r={3.2} fill={OUTLINE} />
                  <circle cx={14} cy={-46} r={expression === 'shocked' ? 8 : 5.8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
                  <circle cx={15} cy={-46} r={3.2} fill={OUTLINE} />
                </>
              )}

              {/* Eyebrows */}
              {expression === 'angry' ? (
                <>
                  <line x1={-24} y1={-60} x2={-6} y2={-54} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
                  <line x1={24} y1={-60} x2={6} y2={-54} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
                </>
              ) : expression === 'nervous' ? (
                <>
                  <line x1={-24} y1={-56} x2={-6} y2={-62} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                  <line x1={24} y1={-56} x2={6} y2={-62} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <line x1={-23} y1={-58} x2={-7} y2={-58} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                  <line x1={7} y1={-58} x2={23} y2={-58} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
                </>
              )}

              {/* Mouth */}
              {expression === 'smirk' && (
                <path d="M -12 -24 Q 4 -16 18 -27" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
              )}
              {expression === 'shocked' && (
                <ellipse cx={0} cy={-22} rx={10} ry={12} fill="#7F1D1D" stroke={OUTLINE} strokeWidth={4} />
              )}
              {expression === 'nervous' && (
                <path d="M -14 -21 Q -6 -26 0 -21 Q 6 -16 14 -21" fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
              )}
              {expression === 'focused' && (
                <line x1={-12} y1={-23} x2={12} y2={-23} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
              )}
              {expression === 'angry' && (
                <path d="M -14 -18 Q 0 -28 14 -18" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
              )}
              {expression === 'deadpan' && (
                <line x1={-10} y1={-22} x2={10} y2={-22} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
              )}
              {expression === 'speaking' && (
                <ellipse cx={0} cy={-22} rx={10} ry={4 + mouthTalk * 0.6} fill="#7F1D1D" stroke={OUTLINE} strokeWidth={3.5} />
              )}

              {/* Sweat drop when nervous */}
              {expression === 'nervous' && (
                <path
                  d={`M 38 ${-58 + (frame % 24) * 1.1} Q 46 ${-46 + (frame % 24) * 1.1} 38 ${-38 + (frame % 24) * 1.1} Q 30 ${-46 + (frame % 24) * 1.1} 38 ${-58 + (frame % 24) * 1.1} Z`}
                  fill="#60A5FA"
                  stroke={OUTLINE}
                  strokeWidth={2.5}
                />
              )}
            </>
          )}

          {/* Guard cap */}
          {s.hasCap && (
            <g transform="translate(0, -76)">
              <path d="M -46 6 Q 0 -36 46 6 Z" fill={s.capColor ?? '#1E3A8A'} stroke={OUTLINE} strokeWidth={5} />
              <rect x={-50} y={4} width={104} height={12} rx={5} fill="#0F172A" stroke={OUTLINE} strokeWidth={4} />
              <circle cx={0} cy={-8} r={7} fill="#FFD60A" stroke={OUTLINE} strokeWidth={2.5} />
            </g>
          )}

          {/* FBI Fedora */}
          {s.hasFedora && (
            <g transform="translate(0, -78)">
              <path d="M -38 2 L -28 -36 Q 0 -46 28 -36 L 38 2 Z" fill="#57402A" stroke={OUTLINE} strokeWidth={5} />
              <rect x={-36} y={-8} width={72} height={10} fill="#1E293B" stroke={OUTLINE} strokeWidth={3} />
              <ellipse cx={0} cy={4} rx={62} ry={12} fill="#785A3D" stroke={OUTLINE} strokeWidth={5} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
