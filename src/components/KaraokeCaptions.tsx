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

  // Pick active group (or hold briefly on the most recent group during tiny pauses)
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

  // Find the active word inside the group
  let activeWordIdx = 0;
  for (let i = 0; i < activeGroup.words.length; i++) {
    if (currentTimeSec >= activeGroup.words[i].startSec) {
      activeWordIdx = i;
    }
  }

  const isYellow = highlightColor === 'yellow';
  const boxBg = isYellow ? '#FFD60A' : '#1D6BFF';
  const boxText = isYellow ? '#141414' : '#FFFFFF';

  return (
    <div
      style={{
        position: 'absolute',
        top: 235,
        left: 72,
        right: 72,
        minHeight: 220,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center',
        columnGap: 18,
        rowGap: 14,
        pointerEvents: 'none',
      }}
    >
      {activeGroup.words.map((item, idx) => {
        const isActive = idx === activeWordIdx && currentTimeSec >= item.startSec - 0.04;
        const wordElapsedFrames = Math.max(0, (currentTimeSec - item.startSec) * fps);
        const wordPop = isActive
          ? spring({
              frame: wordElapsedFrames,
              fps,
              config: {damping: 12, stiffness: 260},
            })
          : 0;
        const scale = isActive ? 1 + 0.09 * Math.min(1, wordPop) : 1;

        return (
          <span
            key={`${item.sceneId}-${idx}-${item.word}`}
            style={{
              display: 'inline-block',
              fontFamily,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1.12,
              textTransform: 'uppercase',
              letterSpacing: -0.5,
              padding: isActive ? '6px 20px 8px 20px' : '6px 6px 8px 6px',
              borderRadius: isActive ? 20 : 0,
              backgroundColor: isActive ? boxBg : 'transparent',
              color: isActive ? boxText : '#FFFFFF',
              border: isActive ? '5px solid #141414' : '5px solid transparent',
              boxShadow: isActive ? '0px 7px 0px #141414' : 'none',
              WebkitTextStroke: isActive ? '0px transparent' : '11px #141414',
              paintOrder: 'stroke fill',
              textShadow: isActive ? 'none' : '0px 6px 0px rgba(20, 20, 20, 0.9)',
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
