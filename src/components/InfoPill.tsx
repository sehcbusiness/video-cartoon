import React from 'react';
import {interpolate, spring} from 'remotion';
import type {BadgeColor} from '../types';

const BADGE_PALETTES: Record<BadgeColor, {bg: string; fg: string; dot: string}> = {
  yellow: {bg: '#FFD60A', fg: '#141414', dot: '#E63946'},
  blue: {bg: '#1D6BFF', fg: '#FFFFFF', dot: '#FFD60A'},
  red: {bg: '#E63946', fg: '#FFFFFF', dot: '#FFE066'},
  emerald: {bg: '#1FA971', fg: '#FFFFFF', dot: '#FFE066'},
};

export interface InfoPillProps {
  label: string;
  color: BadgeColor;
  frame: number;
  fps: number;
  fontFamily: string;
}

export const InfoPill: React.FC<InfoPillProps> = ({label, color, frame, fps, fontFamily}) => {
  if (!label) {
    return null;
  }

  const palette = BADGE_PALETTES[color] ?? BADGE_PALETTES.yellow;
  const pop = spring({
    frame,
    fps,
    config: {damping: 11, stiffness: 180},
  });
  const translateY = interpolate(pop, [0, 1], [-24, 0]);
  const scale = interpolate(pop, [0, 1], [0.75, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 112,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: palette.bg,
          color: palette.fg,
          fontFamily,
          fontWeight: 900,
          fontSize: 32,
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          padding: '12px 30px',
          borderRadius: 999,
          border: '5px solid #141414',
          boxShadow: '6px 6px 0px #141414',
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: palette.dot,
            border: '3px solid #141414',
            flexShrink: 0,
          }}
        />
        <span>{label}</span>
      </div>
    </div>
  );
};
