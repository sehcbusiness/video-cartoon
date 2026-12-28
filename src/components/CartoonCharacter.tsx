import React from 'react';
import {interpolate, spring} from 'remotion';

export type CharacterPose =
  | 'falling'
  | 'standing'
  | 'walking'
  | 'sitting'
  | 'pointing'
  | 'waving'
  | 'injured'
  | 'celebrating'
  | 'huddled';

export type CharacterExpression =
  | 'panicked'
  | 'shocked'
  | 'determined'
  | 'dizzy'
  | 'relieved'
  | 'smiling'
  | 'speaking';

export type CharacterVariant = 'juliane' | 'father' | 'fishermanA' | 'fishermanB';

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
  hasGlasses?: boolean;
  hasBandage?: boolean;
  hasSling?: boolean;
  missingOneShoe?: boolean;
  blinkOffset?: number;
}

const OUTLINE = '#141414';
const STROKE = 5;

const VARIANT_STYLES: Record<
  CharacterVariant,
  {
    skin: string;
    skinShadow: string;
    hair: string;
    shirt: string;
    shirtShadow: string;
    pants: string;
    shoe: string;
    isLongHair: boolean;
    hasHat?: boolean;
    hatColor?: string;
    hasBeard?: boolean;
  }
> = {
  juliane: {
    skin: '#F6C6A0',
    skinShadow: '#E3A479',
    hair: '#E7B44A',
    shirt: '#4FA8FF',
    shirtShadow: '#2E7FD6',
    pants: '#2B3E5E',
    shoe: '#F2647D',
    isLongHair: true,
  },
  father: {
    skin: '#F1BE98',
    skinShadow: '#DCA074',
    hair: '#6B5544',
    shirt: '#F3EFE4',
    shirtShadow: '#D7D1C0',
    pants: '#586A50',
    shoe: '#4A3628',
    isLongHair: false,
    hasBeard: true,
  },
  fishermanA: {
    skin: '#C88D63',
    skinShadow: '#AD7249',
    hair: '#1E1B18',
    shirt: '#FF8A3D',
    shirtShadow: '#D9641D',
    pants: '#36587A',
    shoe: '#5B3A29',
    isLongHair: false,
    hasHat: true,
    hatColor: '#F2D06B',
  },
  fishermanB: {
    skin: '#B97E54',
    skinShadow: '#9B623C',
    hair: '#1C1917',
    shirt: '#2FB980',
    shirtShadow: '#1D8B5D',
    pants: '#3A4A60',
    shoe: '#4C3325',
    isLongHair: false,
    hasHat: true,
    hatColor: '#D9E8F5',
  },
};

export const CartoonCharacter: React.FC<CartoonCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  rotation = 0,
  pose = 'standing',
  expression = 'determined',
  variant = 'juliane',
  frame,
  fps,
  hasGlasses = false,
  hasBandage = false,
  hasSling = false,
  missingOneShoe = false,
  blinkOffset = 0,
}) => {
  const style = VARIANT_STYLES[variant];

  const entrySpring = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 120},
  });

  // Periodic natural blink
  const blinkCycle = (frame + blinkOffset) % 95;
  const isBlinking =
    expression !== 'panicked' &&
    expression !== 'shocked' &&
    blinkCycle >= 86 &&
    blinkCycle <= 91;

  // Breathing & idle bounce
  const breath = Math.sin(frame * 0.14) * 3;
  const fastShake = Math.sin(frame * 0.9) * 3.5;

  // Articulation angles (degrees) driven by pose and frame
  let leftUpperArm = 18;
  let leftLowerArm = 12;
  let rightUpperArm = -18;
  let rightLowerArm = -12;
  let leftUpperLeg = 6;
  let leftLowerLeg = 0;
  let rightUpperLeg = -6;
  let rightLowerLeg = 0;
  let headTilt = Math.sin(frame * 0.08) * 3;
  let bodyBob = breath;
  let bodyLean = 0;

  if (pose === 'falling') {
    leftUpperArm = -135 + Math.sin(frame * 0.55) * 18;
    leftLowerArm = -22 + Math.cos(frame * 0.7) * 14;
    rightUpperArm = 135 + Math.cos(frame * 0.52) * 18;
    rightLowerArm = 22 + Math.sin(frame * 0.65) * 14;
    leftUpperLeg = 28 + Math.sin(frame * 0.6) * 16;
    leftLowerLeg = -35;
    rightUpperLeg = -24 + Math.cos(frame * 0.62) * 16;
    rightLowerLeg = 32;
    headTilt = fastShake * 1.4;
    bodyBob = Math.sin(frame * 0.5) * 8;
  } else if (pose === 'walking') {
    const stride = Math.sin(frame * 0.24);
    leftUpperLeg = stride * 28;
    leftLowerLeg = Math.max(0, -stride * 22);
    rightUpperLeg = -stride * 28;
    rightLowerLeg = Math.max(0, stride * 22);
    leftUpperArm = -stride * 30;
    leftLowerArm = -16;
    rightUpperArm = stride * 30;
    rightLowerArm = -16;
    bodyBob = Math.abs(Math.cos(frame * 0.24)) * -10;
    bodyLean = 5;
    headTilt = Math.sin(frame * 0.24) * 3;
  } else if (pose === 'sitting') {
    leftUpperLeg = -75;
    leftLowerLeg = 72;
    rightUpperLeg = -62;
    rightLowerLeg = 58;
    leftUpperArm = 28;
    leftLowerArm = -34;
    rightUpperArm = -18;
    rightLowerArm = 22;
    bodyBob = breath * 0.6;
    headTilt = expression === 'dizzy' ? Math.sin(frame * 0.18) * 10 : -4;
  } else if (pose === 'pointing') {
    rightUpperArm = -102 + Math.sin(frame * 0.16) * 5;
    rightLowerArm = -10;
    leftUpperArm = 20;
    leftLowerArm = 25;
    headTilt = interpolate(entrySpring, [0, 1], [-8, 3]);
  } else if (pose === 'waving') {
    const wave = Math.sin(frame * 0.42) * 18;
    rightUpperArm = -132 + wave * 0.6;
    rightLowerArm = -28 + wave;
    leftUpperArm = 24;
    leftLowerArm = 10;
    bodyBob = Math.sin(frame * 0.21) * 5;
  } else if (pose === 'injured') {
    leftUpperArm = 22;
    leftLowerArm = -55;
    rightUpperArm = -12;
    rightLowerArm = 14;
    leftUpperLeg = -8;
    rightUpperLeg = 14;
    bodyLean = -4;
    headTilt = -6 + Math.sin(frame * 0.08) * 2;
  } else if (pose === 'celebrating') {
    const bounce = Math.abs(Math.sin(frame * 0.28)) * -16;
    leftUpperArm = -142 + Math.sin(frame * 0.35) * 10;
    leftLowerArm = -12;
    rightUpperArm = 142 - Math.sin(frame * 0.35) * 10;
    rightLowerArm = 12;
    leftUpperLeg = 12;
    rightUpperLeg = -12;
    bodyBob = bounce;
    headTilt = Math.sin(frame * 0.28) * 5;
  } else if (pose === 'huddled') {
    leftUpperArm = 36;
    leftLowerArm = -78;
    rightUpperArm = -36;
    rightLowerArm = 78;
    leftUpperLeg = -46;
    leftLowerLeg = 84;
    rightUpperLeg = -38;
    rightLowerLeg = 78;
    bodyBob = Math.sin(frame * 0.85) * 2.5;
    headTilt = 8 + Math.sin(frame * 0.7) * 1.5;
  }

  // Override arm pose if wearing a sling
  if (hasSling) {
    leftUpperArm = 26;
    leftLowerArm = -78;
  }

  const speakingMouth = 6 + Math.abs(Math.sin(frame * 0.55)) * 10;
  const hairWave = Math.sin(frame * (pose === 'falling' ? 0.65 : 0.14)) * (pose === 'falling' ? 14 : 5);

  const renderEyes = () => {
    if (isBlinking) {
      return (
        <g>
          <path d="M -24 -8 Q -15 -2 -6 -8" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M 6 -8 Q 15 -2 24 -8" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      );
    }

    if (expression === 'dizzy') {
      const spin = (frame * 14) % 360;
      return (
        <g>
          <g transform={`translate(-15 -8) rotate(${spin})`}>
            <circle r={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
            <path d="M -5 0 A 5 5 0 1 1 5 0 A 2.5 2.5 0 1 1 0 0" fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
          </g>
          <g transform={`translate(15 -8) rotate(${-spin})`}>
            <circle r={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
            <path d="M -5 0 A 5 5 0 1 1 5 0 A 2.5 2.5 0 1 1 0 0" fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
      );
    }

    if (expression === 'relieved' || expression === 'smiling') {
      const wide = expression === 'relieved';
      return (
        <g>
          {wide ? (
            <>
              <path d="M -24 -6 Q -15 -18 -6 -6" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
              <path d="M 6 -6 Q 15 -18 24 -6" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx={-15} cy={-8} rx={9} ry={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
              <circle cx={-14} cy={-7} r={4.5} fill={OUTLINE} />
              <circle cx={-16} cy={-10} r={2} fill="#FFFFFF" />
              <ellipse cx={15} cy={-8} rx={9} ry={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
              <circle cx={14} cy={-7} r={4.5} fill={OUTLINE} />
              <circle cx={12} cy={-10} r={2} fill="#FFFFFF" />
            </>
          )}
        </g>
      );
    }

    const eyeRadiusY = expression === 'panicked' || expression === 'shocked' ? 12.5 : 10.5;
    const pupilR = expression === 'panicked' ? 3.4 : expression === 'shocked' ? 4 : 5;
    const pupilShakeX = expression === 'panicked' ? Math.sin(frame * 1.1) * 1.6 : 0;
    const pupilShakeY = expression === 'panicked' ? Math.cos(frame * 0.9) * 1.2 : 0;

    return (
      <g>
        <ellipse cx={-15} cy={-8} rx={9.5} ry={eyeRadiusY} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={-15 + pupilShakeX} cy={-7 + pupilShakeY} r={pupilR} fill={OUTLINE} />
        <circle cx={-17.5 + pupilShakeX} cy={-10 + pupilShakeY} r={2} fill="#FFFFFF" />

        <ellipse cx={15} cy={-8} rx={9.5} ry={eyeRadiusY} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={15 + pupilShakeX} cy={-7 + pupilShakeY} r={pupilR} fill={OUTLINE} />
        <circle cx={12.5 + pupilShakeX} cy={-10 + pupilShakeY} r={2} fill="#FFFFFF" />
      </g>
    );
  };

  const renderBrows = () => {
    if (expression === 'panicked' || expression === 'shocked') {
      return (
        <g stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round">
          <line x1={-25} y1={-24} x2={-7} y2={-30} />
          <line x1={25} y1={-24} x2={7} y2={-30} />
        </g>
      );
    }
    if (expression === 'determined') {
      return (
        <g stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round">
          <line x1={-25} y1={-26} x2={-7} y2={-21} />
          <line x1={25} y1={-26} x2={7} y2={-21} />
        </g>
      );
    }
    if (expression === 'dizzy') {
      return (
        <g stroke={OUTLINE} strokeWidth={4} strokeLinecap="round">
          <path d="M -25 -22 Q -16 -27 -7 -21" fill="none" />
          <path d="M 7 -21 Q 16 -27 25 -22" fill="none" />
        </g>
      );
    }
    return (
      <g stroke={OUTLINE} strokeWidth={4} strokeLinecap="round">
        <path d="M -24 -24 Q -15 -30 -7 -25" fill="none" />
        <path d="M 7 -25 Q 15 -30 24 -24" fill="none" />
      </g>
    );
  };

  const renderMouth = () => {
    switch (expression) {
      case 'panicked':
        return (
          <g>
            <ellipse cx={0} cy={17} rx={13} ry={14 + Math.sin(frame * 0.6) * 2} fill="#7A1D24" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-9} y={5} width={18} height={6} rx={2} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={2.5} />
            <ellipse cx={0} cy={25} rx={7} ry={4} fill="#F26B7A" />
          </g>
        );
      case 'shocked':
        return <ellipse cx={0} cy={16} rx={8.5} ry={11} fill="#7A1D24" stroke={OUTLINE} strokeWidth={4} />;
      case 'dizzy':
        return <path d="M -13 18 Q -6 12 0 18 Q 6 24 13 18" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />;
      case 'determined':
        return <path d="M -11 18 Q 0 14 11 17" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />;
      case 'relieved':
        return (
          <g>
            <path d="M -14 13 Q 0 28 14 13 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -9 18 Q 0 22 9 18" fill="none" stroke={OUTLINE} strokeWidth={2} />
          </g>
        );
      case 'smiling':
        return <path d="M -14 14 Q 0 29 14 14" fill="none" stroke={OUTLINE} strokeWidth={4.8} strokeLinecap="round" />;
      case 'speaking':
        return (
          <g>
            <ellipse cx={0} cy={17} rx={10} ry={speakingMouth * 0.72} fill="#7A1D24" stroke={OUTLINE} strokeWidth={4} />
          </g>
        );
      default:
        return <path d="M -10 17 L 10 17" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />;
    }
  };

  return (
    <g
      transform={`translate(${x}, ${y + bodyBob}) rotate(${rotation + bodyLean}) scale(${flipX ? -scale : scale}, ${scale})`}
    >
      {/* Back Hair (for long hair characters) */}
      {style.isLongHair && (
        <path
          d={`M -44 -90 Q ${-58 - hairWave} -30 ${-50 - hairWave} 22 Q -25 32 0 26 Q 25 32 ${50 - hairWave * 0.7} 22 Q ${58 - hairWave * 0.7} -30 44 -90 Z`}
          fill={style.hair}
          stroke={OUTLINE}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      )}

      {/* Left Leg */}
      <g transform={`translate(-16, 86) rotate(${leftUpperLeg})`}>
        <rect x={-12} y={0} width={24} height={50} rx={12} fill={style.pants} stroke={OUTLINE} strokeWidth={STROKE} />
        <g transform={`translate(0, 46) rotate(${leftLowerLeg})`}>
          <rect x={-10} y={0} width={20} height={46} rx={10} fill={missingOneShoe ? style.skin : style.pants} stroke={OUTLINE} strokeWidth={STROKE} />
          {/* Left foot / bare foot when missing one shoe */}
          {missingOneShoe ? (
            <ellipse cx={5} cy={49} rx={14} ry={8} fill={style.skin} stroke={OUTLINE} strokeWidth={4} />
          ) : (
            <path d="M -11 40 L 18 40 Q 24 44 21 53 L -12 53 Z" fill={style.shoe} stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
          )}
        </g>
      </g>

      {/* Right Leg */}
      <g transform={`translate(16, 86) rotate(${rightUpperLeg})`}>
        <rect x={-12} y={0} width={24} height={50} rx={12} fill={style.pants} stroke={OUTLINE} strokeWidth={STROKE} />
        <g transform={`translate(0, 46) rotate(${rightLowerLeg})`}>
          <rect x={-10} y={0} width={20} height={46} rx={10} fill={style.pants} stroke={OUTLINE} strokeWidth={STROKE} />
          <path d="M -11 40 L 18 40 Q 24 44 21 53 L -12 53 Z" fill={style.shoe} stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        </g>
      </g>

      {/* Back/Left Arm */}
      <g transform={`translate(-34, 14) rotate(${leftUpperArm})`}>
        <rect x={-10} y={0} width={20} height={44} rx={10} fill={style.shirtShadow} stroke={OUTLINE} strokeWidth={STROKE} />
        <g transform={`translate(0, 38) rotate(${leftLowerArm})`}>
          <rect x={-9} y={0} width={18} height={38} rx={9} fill={style.skinShadow} stroke={OUTLINE} strokeWidth={STROKE} />
          <circle cx={0} cy={40} r={10.5} fill={style.skin} stroke={OUTLINE} strokeWidth={4.5} />
        </g>
      </g>

      {/* Torso */}
      <g>
        <path
          d="M -38 8 Q -38 -6 -22 -8 L 22 -8 Q 38 -6 38 8 L 32 92 Q 30 98 20 98 L -20 98 Q -30 98 -32 92 Z"
          fill={style.shirt}
          stroke={OUTLINE}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* Cel shadow on right side of torso */}
        <path
          d="M 14 -6 Q 34 -4 36 8 L 30 92 Q 28 96 20 96 L 12 96 Z"
          fill={style.shirtShadow}
          opacity={0.45}
        />
        {/* Collar */}
        <path d="M -16 -8 Q 0 12 16 -8" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
        {/* Belt */}
        <rect x={-32} y={84} width={64} height={11} rx={3} fill="#3B2E27" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-7} y={84} width={14} height={11} rx={2} fill="#FFD60A" stroke={OUTLINE} strokeWidth={3} />
        {/* Sling strap */}
        {hasSling && (
          <path d="M -14 -8 L 26 42 L 10 56 L -34 10 Z" fill="#F8F5EE" stroke={OUTLINE} strokeWidth={4.5} strokeLinejoin="round" />
        )}
      </g>

      {/* Front/Right Arm */}
      <g transform={`translate(34, 14) rotate(${rightUpperArm})`}>
        <rect x={-10} y={0} width={20} height={44} rx={10} fill={style.shirt} stroke={OUTLINE} strokeWidth={STROKE} />
        <g transform={`translate(0, 38) rotate(${rightLowerArm})`}>
          <rect x={-9} y={0} width={18} height={38} rx={9} fill={style.skin} stroke={OUTLINE} strokeWidth={STROKE} />
          <circle cx={0} cy={40} r={10.5} fill={style.skin} stroke={OUTLINE} strokeWidth={4.5} />
        </g>
      </g>

      {/* Neck */}
      <rect x={-11} y={-24} width={22} height={22} rx={7} fill={style.skinShadow} stroke={OUTLINE} strokeWidth={STROKE} />

      {/* Head Group */}
      <g transform={`translate(0, -64) rotate(${headTilt})`}>
        {/* Ears */}
        <circle cx={-40} cy={-2} r={10} fill={style.skinShadow} stroke={OUTLINE} strokeWidth={4.5} />
        <circle cx={40} cy={-2} r={10} fill={style.skin} stroke={OUTLINE} strokeWidth={4.5} />

        {/* Face */}
        <ellipse cx={0} cy={-2} rx={42} ry={44} fill={style.skin} stroke={OUTLINE} strokeWidth={STROKE} />
        {/* Subtle cheek blush */}
        <ellipse cx={-23} cy={8} rx={8} ry={4.5} fill="#FF8C8C" opacity={0.45} />
        <ellipse cx={23} cy={8} rx={8} ry={4.5} fill="#FF8C8C" opacity={0.45} />

        {/* Beard for father */}
        {style.hasBeard && (
          <path
            d="M -32 10 Q -28 42 0 44 Q 28 42 32 10 Q 16 26 0 26 Q -16 26 -32 10 Z"
            fill="#574233"
            stroke={OUTLINE}
            strokeWidth={4}
            opacity={0.92}
          />
        )}

        {/* Hair cap / bangs */}
        <path
          d={
            style.isLongHair
              ? `M -44 -8 Q -42 -54 0 -54 Q 42 -54 44 -8 Q 30 -32 12 -28 Q -6 -38 -20 -22 Q -34 -26 -44 -8 Z`
              : `M -43 -10 Q -40 -52 0 -52 Q 40 -52 43 -10 Q 28 -30 6 -34 Q -16 -30 -43 -10 Z`
          }
          fill={style.hair}
          stroke={OUTLINE}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />

        {/* Optional Fisherman Hat */}
        {style.hasHat && (
          <g transform="translate(0, -34)">
            <ellipse cx={0} cy={4} rx={58} ry={12} fill={style.hatColor} stroke={OUTLINE} strokeWidth={4.5} />
            <path d="M -34 2 Q -30 -28 0 -28 Q 30 -28 34 2 Z" fill={style.hatColor} stroke={OUTLINE} strokeWidth={4.5} />
            <rect x={-33} y={-7} width={66} height={8} rx={3} fill="#C94B3A" stroke={OUTLINE} strokeWidth={3} />
          </g>
        )}

        {/* Forehead bandage */}
        {hasBandage && (
          <g transform="translate(-14, -28) rotate(-14)">
            <rect x={-16} y={-7} width={32} height={14} rx={4} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={3.5} />
            <line x1={-6} y1={-4} x2={-6} y2={4} stroke="#E86F7A" strokeWidth={2.5} />
            <line x1={6} y1={-4} x2={6} y2={4} stroke="#E86F7A" strokeWidth={2.5} />
          </g>
        )}

        {renderBrows()}
        {renderEyes()}

        {/* Optional glasses */}
        {hasGlasses && (
          <g fill="none" stroke={OUTLINE} strokeWidth={4}>
            <circle cx={-15} cy={-8} r={13} fill="rgba(220,245,255,0.28)" />
            <circle cx={15} cy={-8} r={13} fill="rgba(220,245,255,0.28)" />
            <line x1={-2} y1={-8} x2={2} y2={-8} />
          </g>
        )}

        {/* Cute cartoon nose */}
        <path d="M 0 -2 Q 6 6 -2 9" fill="none" stroke={OUTLINE} strokeWidth={3.8} strokeLinecap="round" />

        {renderMouth()}
      </g>
    </g>
  );
};
