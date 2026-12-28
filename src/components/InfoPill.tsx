import React from 'react';
import {interpolate, spring} from 'remotion';
import type {BadgeColor} from '../types';

const BADGE_PALETTES: Record<BadgeColor, {bg: string; fg: string; dot: string}> = {
  yellow: {bg: '#FFD60A', fg: '#10131A', dot: '#E63946'},
  blue: {bg: '#1D6BFF', fg: '#FFFFFF', dot: '#FFD60A'},
  red: {bg: '#E63946', fg: '#FFFFFF', dot: '#FFD60A'},
  emerald: {bg: '#10B981', fg: '#0B1310', dot: '#FFD60A'},
};

export interface InfoPillProps {
  label: string;
  chapter?: string;
  color: BadgeColor;
  frame: number;
  fps: number;
  fontFamily: string;
}

export const InfoPill: React.FC<InfoPillProps> = ({
  label,
  chapter,
  color,
  frame,
  fps,
  fontFamily,
}) => {
  if (!label) {
    return null;
  }

  const palette = BADGE_PALETTES[color] ?? BADGE_PALETTES.yellow;
  const pop = spring({
    frame,
    fps,
    config: {damping: 12, stiffness: 210},
  });
  const translateY = interpolate(pop, [0, 1], [-22, 0]);
  const scale = interpolate(pop, [0, 1], [0.78, 1]);
  const pulse = 0.8 + 0.2 * Math.sin(frame * 0.22);

  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 64,
        right: 64,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {chapter && (
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3.5,
            textTransform: 'uppercase',
            color: '#F8FAFC',
            backgroundColor: 'rgba(11, 19, 43, 0.78)',
            padding: '5px 18px',
            borderRadius: 999,
            border: '2px solid rgba(255, 255, 255, 0.22)',
            transform: `translateY(${translateY * 0.6}px)`,
          }}
        >
          {chapter}
        </div>
      )}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: palette.bg,
          color: palette.fg,
          fontFamily,
          fontWeight: 900,
          fontSize: 31,
          letterSpacing: 1.4,
          textTransform: 'uppercase',
          padding: '11px 28px',
          borderRadius: 999,
          border: '5px solid #0F1117',
          boxShadow: '6px 6px 0px #0F1117',
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: palette.dot,
            border: '3px solid #0F1117',
            opacity: pulse,
            flexShrink: 0,
          }}
        />
        <span>{label}</span>
      </div>
    </div>
  );
};
