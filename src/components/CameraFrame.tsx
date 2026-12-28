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
  isFirstScene?: boolean;
  isLastScene?: boolean;
  children: React.ReactNode;
}

export const CameraFrame: React.FC<CameraFrameProps> = ({
  camera,
  mood = 'noir',
  frame,
  fps,
  durationInFrames,
  sceneIndex = 0,
  isFirstScene = false,
  isLastScene = false,
  children,
}) => {
  const safeDuration = Math.max(1, durationInFrames - 1);
  const progress = Math.min(1, Math.max(0, frame / safeDuration));
  const phase = sceneIndex * 1.9;

  const zoomDelta = camera.zoomTo - camera.zoomFrom;
  const fallbackZoomDir = sceneIndex % 2 === 0 ? 0.06 : -0.05;
  const baseZoomTo =
    Math.abs(zoomDelta) < 0.025 ? camera.zoomFrom + fallbackZoomDir : camera.zoomTo;

  const baseZoom = interpolate(frame, [0, safeDuration], [camera.zoomFrom, baseZoomTo], {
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

  const driftAmp =
    mood === 'tension' ? 6.5 : mood === 'impact' ? 5.5 : mood === 'noir' ? 4.2 : 3.2;
  const driftX =
    Math.sin(frame * 0.055 + phase) * driftAmp +
    Math.sin(frame * 0.13 + phase * 0.6) * (driftAmp * 0.3);
  const driftY =
    Math.cos(frame * 0.048 + phase * 1.1) * (driftAmp * 0.8) +
    Math.sin(frame * 0.11 + phase) * (driftAmp * 0.25);

  const cutPunch = spring({
    frame,
    fps,
    config: {
      damping: mood === 'impact' ? 9 : 14,
      stiffness: mood === 'impact' ? 240 : 190,
    },
  });
  const entryBoostAmp =
    isFirstScene || mood === 'loop'
      ? 0.025
      : mood === 'impact'
        ? 0.085
        : mood === 'tension'
          ? 0.055
          : 0.038;
  const entryScaleBoost = interpolate(cutPunch, [0, 1], [1 + entryBoostAmp, 1]);

  const impactDecay = Math.exp(-frame / 7);
  let reactionX = 0;
  let reactionY = 0;
  let reactionRot = 0;
  let reactionZoom = 0;

  if (mood === 'impact') {
    const midHitFrame = Math.round(safeDuration * 0.28);
    const midDecay = frame >= midHitFrame ? Math.exp(-(frame - midHitFrame) / 6) * 0.6 : 0;
    const shakeStrength = impactDecay + midDecay;
    reactionX = Math.sin(frame * 1.95 + phase) * 13 * shakeStrength;
    reactionY = Math.cos(frame * 2.25 + phase) * 9 * shakeStrength;
    reactionRot = Math.sin(frame * 1.55) * 1.2 * shakeStrength;
    reactionZoom = midDecay * 0.03;
  } else if (mood === 'tension') {
    reactionX = Math.sin(frame * 0.9 + phase) * 2.8;
    reactionY = Math.cos(frame * 1.1 + phase) * 2.2;
    reactionRot = Math.sin(frame * 0.08 + phase) * 0.85 + Math.sin(frame * 1.4) * 0.45 * impactDecay;
    reactionZoom = 0.015 * Math.sin(frame * 0.14);
  } else if (mood === 'noir' || mood === 'loop') {
    reactionRot = Math.sin(frame * 0.045 + phase) * 0.55;
    reactionZoom = Math.sin(progress * Math.PI) * 0.022;
  } else if (mood === 'triumph') {
    reactionRot = interpolate(cutPunch, [0, 1], [0.75 * (sceneIndex % 2 === 0 ? 1 : -1), 0]);
    reactionZoom = Math.sin(progress * Math.PI) * 0.028;
  }

  // Exit push eases smoothly except on final loop scene so repeat connects cleanly
  const exitPush = isLastScene
    ? 0
    : interpolate(frame, [Math.max(0, safeDuration - 6), safeDuration], [0, 0.02], {
        easing: Easing.in(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const finalScale = Math.max(1.06, baseZoom * entryScaleBoost + reactionZoom + exitPush);
  const finalX = basePanX + driftX + reactionX;
  const finalY = basePanY + driftY + reactionY;

  // Skip jarring flash on frame 0 so video loops seamlessly back to the start
  const flashPeak =
    isFirstScene || mood === 'loop'
      ? 0
      : mood === 'impact'
        ? 0.28
        : mood === 'tension'
          ? 0.18
          : 0.11;
  const flashOpacity =
    flashPeak > 0
      ? interpolate(frame, [0, 5], [flashPeak, 0], {extrapolateRight: 'clamp'})
      : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#0B132B'}}>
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
            backgroundColor: '#FFF7D6',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
