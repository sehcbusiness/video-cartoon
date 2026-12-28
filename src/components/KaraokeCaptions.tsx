import React from 'react';
import {spring} from 'remotion';
import type {HighlightColor, WordTiming} from '../types';

export interface KaraokeCaptionsProps {
  words: WordTiming[];
  currentTimeSec: number;
  highlightColor: HighlightColor;
  fontFamily: string;
  fps: number;
}

const MAX_WORDS_PER_GROUP = 4;

const HIGHLIGHT_PALETTES: Record<HighlightColor, {bg: string; fg: string}> = {
  yellow: {bg: '#FFD60A', fg: '#0F1117'},
  blue: {bg: '#1D6BFF', fg: '#FFFFFF'},
  red: {bg: '#E63946', fg: '#FFFFFF'},
  emerald: {bg: '#10B981', fg: '#071410'},
};

interface WordGroup {
  sceneId: string;
  words: WordTiming[];
  startSec: number;
  endSec: number;
}

function buildWordGroups(words: WordTiming[]): WordGroup[] {
  const groups: WordGroup[] = [];
  let buffer: WordTiming[] = [];

  for (const w of words) {
    const startsNewScene = buffer.length > 0 && buffer[0].sceneId !== w.sceneId;
    if (startsNewScene || buffer.length >= MAX_WORDS_PER_GROUP) {
      groups.push({
        sceneId: buffer[0].sceneId,
        words: buffer,
        startSec: buffer[0].startSec,
        endSec: buffer[buffer.length - 1].endSec,
      });
      buffer = [];
    }
    buffer.push(w);
  }

  if (buffer.length > 0) {
    groups.push({
      sceneId: buffer[0].sceneId,
      words: buffer,
      startSec: buffer[0].startSec,
      endSec: buffer[buffer.length - 1].endSec,
    });
  }

  return groups;
}

export const KaraokeCaptions: React.FC<KaraokeCaptionsProps> = ({
  words,
  currentTimeSec,
  highlightColor,
  fontFamily,
  fps,
}) => {
  const groups = React.useMemo(() => buildWordGroups(words), [words]);

  if (groups.length === 0) {
    return null;
  }

  let activeGroup = groups[0];
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const nextStart = i + 1 < groups.length ? groups[i + 1].startSec : g.endSec + 2.0;
    if (currentTimeSec >= g.startSec && currentTimeSec < nextStart) {
      activeGroup = g;
      break;
    }
    if (currentTimeSec >= g.endSec) {
      activeGroup = g;
    }
  }

  let activeWordIdx = 0;
  for (let i = 0; i < activeGroup.words.length; i++) {
    if (currentTimeSec >= activeGroup.words[i].startSec - 0.025) {
      activeWordIdx = i;
    }
  }

  const palette = HIGHLIGHT_PALETTES[highlightColor] ?? HIGHLIGHT_PALETTES.yellow;

  return (
    <div
      style={{
        position: 'absolute',
        top: 1175,
        left: 64,
        right: 64,
        minHeight: 230,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
        columnGap: 16,
        rowGap: 14,
        pointerEvents: 'none',
      }}
    >
      {activeGroup.words.map((item, idx) => {
        const isActive = idx === activeWordIdx && currentTimeSec >= item.startSec - 0.04;
        const isPast = idx < activeWordIdx;
        const wordElapsedFrames = Math.max(0, (currentTimeSec - item.startSec) * fps);
        const wordPop = isActive
          ? spring({
              frame: wordElapsedFrames,
              fps,
              config: {damping: 12, stiffness: 280},
            })
          : 0;
        const scale = isActive ? 1 + 0.1 * Math.min(1, wordPop) : 1;

        return (
          <span
            key={`${item.sceneId}-${idx}-${item.word}`}
            style={{
              display: 'inline-block',
              fontFamily,
              fontWeight: 900,
              fontSize: 62,
              lineHeight: 1.12,
              textTransform: 'uppercase',
              letterSpacing: -0.6,
              textAlign: 'center',
              padding: isActive ? '6px 22px 8px 22px' : '6px 6px 8px 6px',
              borderRadius: isActive ? 20 : 0,
              backgroundColor: isActive ? palette.bg : 'transparent',
              color: isActive ? palette.fg : isPast ? '#E2E8F0' : '#FFFFFF',
              border: isActive ? '5px solid #0F1117' : '5px solid transparent',
              boxShadow: isActive ? '0px 8px 0px #0F1117' : 'none',
              WebkitTextStroke: isActive ? '0px transparent' : '11px #0F1117',
              paintOrder: 'stroke fill',
              textShadow: isActive ? 'none' : '0px 6px 0px rgba(15, 17, 23, 0.92)',
              opacity: isActive ? 1 : isPast ? 0.95 : 0.92,
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            {item.word}
          </span>
        );
      })}
    </div>
  );
};
