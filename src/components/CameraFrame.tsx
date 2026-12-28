import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import type {CameraMood, CameraPreset} from '../types';

export interface CameraFrameProps {
  camera: CameraPreset;
  mood?: CameraMood;
  frame: number;
  fps: number;
  durationInFrames: number;
  sceneIndex?: number;
  children: React.ReactNode;
}

export const CameraFrame: React.FC<CameraFrameProps> = ({
  camera,
  mood = 'calm',
  frame,
  fps,
  durationInFrames,
  sceneIndex = 0,
  children,
}) => {
  const safeDuration = Math.max(1, durationInFrames - 1);
  const progress = Math.min(1, Math.max(0, frame / safeDuration));
  const phase = sceneIndex * 1.7;

  // Ensure continuous motion even when zoomFrom/zoomTo or pan values match.
  const zoomDelta = camera.zoomTo - camera.zoomFrom;
  const fallbackZoomDir = sceneIndex % 2 === 0 ? 0.055 : -0.05;
  const baseZoomFrom = camera.zoomFrom;
  const baseZoomTo =
    Math.abs(zoomDelta) < 0.025 ? camera.zoomFrom + fallbackZoomDir : camera.zoomTo;

  const baseZoom = interpolate(frame, [0, safeDuration], [baseZoomFrom, baseZoomTo], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const panXDelta = camera.panXTo - camera.panXFrom;
  const fallbackPanX = sceneIndex % 2 === 0 ? 18 : -18;
  const basePanX = interpolate(
    frame,
    [0, safeDuration],
    [camera.panXFrom, Math.abs(panXDelta) < 8 ? camera.panXFrom + fallbackPanX : camera.panXTo],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const basePanY = interpolate(frame, [0, safeDuration], [camera.panYFrom, camera.panYTo], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gentle organic breathing/handheld camera drift across the entire shot
  const driftAmp = mood === 'tension' ? 7 : mood === 'impact' ? 5.5 : 3.5;
  const driftX =
    Math.sin(frame * 0.065 + phase) * driftAmp + Math.sin(frame * 0.145 + phase * 0.7) * (driftAmp * 0.35);
  const driftY =
    Math.cos(frame * 0.055 + phase * 1.1) * (driftAmp * 0.85) +
    Math.sin(frame * 0.12 + phase) * (driftAmp * 0.25);

  // Subtle snappy cut punch-in on entry
  const cutPunch = spring({
    frame,
    fps,
    config: {
      damping: mood === 'impact' ? 9 : 14,
      stiffness: mood === 'impact' ? 250 : 200,
    },
  });
  const entryBoostAmp = mood === 'impact' ? 0.09 : mood === 'tension' ? 0.06 : 0.04;
  const entryScaleBoost = interpolate(cutPunch, [0, 1], [1 + entryBoostAmp, 1]);

  // Mood-specific camera micro-reactions (cut shake, tension tremor, triumph swell)
  const impactDecay = Math.exp(-frame / 7);
  let reactionX = 0;
  let reactionY = 0;
  let reactionRot = 0;
  let reactionZoom = 0;

  if (mood === 'impact') {
    // Punchy damped impact shake right at cut & brief secondary shudder
    const midHitFrame = Math.round(safeDuration * 0.26);
    const midDecay = frame >= midHitFrame ? Math.exp(-(frame - midHitFrame) / 6) * 0.65 : 0;
    const shakeStrength = impactDecay + midDecay;
    reactionX = Math.sin(frame * 1.9 + phase) * 14 * shakeStrength;
    reactionY = Math.cos(frame * 2.2 + phase) * 10 * shakeStrength;
    reactionRot = Math.sin(frame * 1.6) * 1.35 * shakeStrength;
    reactionZoom = midDecay * 0.035;
  } else if (mood === 'tension') {
    reactionX = Math.sin(frame * 0.95 + phase) * 3.2;
    reactionY = Math.cos(frame * 1.15 + phase) * 2.6;
    reactionRot = Math.sin(frame * 0.09 + phase) * 0.9 + Math.sin(frame * 1.4) * 0.55 * impactDecay;
    reactionZoom = 0.015 * Math.sin(frame * 0.16);
  } else if (mood === 'triumph') {
    reactionRot = interpolate(cutPunch, [0, 1], [0.85 * (sceneIndex % 2 === 0 ? 1 : -1), 0]);
    reactionZoom = Math.sin(progress * Math.PI) * 0.03;
  } else {
    reactionRot =
      Math.sin(frame * 0.05 + phase) * 0.45 +
      interpolate(cutPunch, [0, 1], [0.7 * (sceneIndex % 2 === 0 ? 1 : -1), 0]);
  }

  // Subtle exit momentum push in final 6 frames so cuts flow smoothly
  const exitPush = interpolate(frame, [Math.max(0, safeDuration - 6), safeDuration], [0, 0.02], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Safety overscale so continuous drift, pan, and rotation never expose frame edges
  const finalScale = Math.max(1.06, baseZoom * entryScaleBoost + reactionZoom + exitPush);
  const finalX = basePanX + driftX + reactionX;
  const finalY = basePanY + driftY + reactionY;

  // Brief bright comic flash on cut
  const flashPeak = mood === 'impact' ? 0.34 : mood === 'tension' ? 0.24 : 0.16;
  const flashOpacity = interpolate(frame, [0, 5], [flashPeak, 0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#141414'}}>
      <div
        style={{
          width: 1080,
          height: 1920,
          transformOrigin: 'center center',
          transform: `translate(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px) rotate(${reactionRot.toFixed(2)}deg) scale(${finalScale.toFixed(4)})`,
        }}
      >
        {children}
      </div>
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#FFFFFF',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
