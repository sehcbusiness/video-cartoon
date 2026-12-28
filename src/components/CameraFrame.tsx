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

const CANVAS_W = 1080;
const CANVAS_H = 1920;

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

  // Keyframed object-directed zoom & pan with smooth cubic easing
  const zoomDelta = camera.zoomTo - camera.zoomFrom;
  const fallbackZoomDir = sceneIndex % 2 === 0 ? 0.12 : -0.09;
  const targetZoomTo =
    Math.abs(zoomDelta) < 0.03 ? camera.zoomFrom + fallbackZoomDir : camera.zoomTo;

  const baseZoom = interpolate(frame, [0, safeDuration], [camera.zoomFrom, targetZoomTo], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const panXDelta = camera.panXTo - camera.panXFrom;
  const fallbackPanX = sceneIndex % 2 === 0 ? 28 : -28;
  const targetPanXTo =
    Math.abs(panXDelta) < 6 && !isLastScene ? camera.panXFrom + fallbackPanX : camera.panXTo;

  const basePanX = interpolate(frame, [0, safeDuration], [camera.panXFrom, targetPanXTo], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const basePanY = interpolate(frame, [0, safeDuration], [camera.panYFrom, camera.panYTo], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gentle organic breathing/handheld drift (calmed during seamless loop landing)
  const loopDamp = isLastScene ? interpolate(progress, [0.7, 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const driftAmp =
    (mood === 'tension' ? 6.0 : mood === 'impact' ? 5.0 : mood === 'noir' ? 4.0 : 3.0) * loopDamp;
  const driftX =
    Math.sin(frame * 0.055 + phase) * driftAmp +
    Math.sin(frame * 0.125 + phase * 0.6) * (driftAmp * 0.28);
  const driftY =
    Math.cos(frame * 0.048 + phase * 1.1) * (driftAmp * 0.78) +
    Math.sin(frame * 0.11 + phase) * (driftAmp * 0.22);

  // Subtle snappy cut punch-in on entry
  const cutPunch = spring({
    frame,
    fps,
    config: {
      damping: mood === 'impact' ? 9 : 14,
      stiffness: mood === 'impact' ? 235 : 185,
    },
  });
  const entryBoostAmp =
    isFirstScene || mood === 'loop'
      ? 0.015
      : mood === 'impact'
        ? 0.075
        : mood === 'tension'
          ? 0.05
          : 0.032;
  const entryScaleBoost = interpolate(cutPunch, [0, 1], [1 + entryBoostAmp, 1]);

  // Mood-specific micro-reactions (shakes, tension sway, noir drift)
  const impactDecay = Math.exp(-frame / 7);
  let reactionX = 0;
  let reactionY = 0;
  let reactionRot = 0;
  let reactionZoom = 0;

  if (mood === 'impact') {
    const midHitFrame = Math.round(safeDuration * 0.28);
    const midDecay = frame >= midHitFrame ? Math.exp(-(frame - midHitFrame) / 6) * 0.55 : 0;
    const shakeStrength = impactDecay + midDecay;
    reactionX = Math.sin(frame * 1.95 + phase) * 12 * shakeStrength;
    reactionY = Math.cos(frame * 2.25 + phase) * 8 * shakeStrength;
    reactionRot = Math.sin(frame * 1.55) * 1.15 * shakeStrength;
    reactionZoom = midDecay * 0.025;
  } else if (mood === 'tension') {
    reactionX = Math.sin(frame * 0.9 + phase) * 2.4;
    reactionY = Math.cos(frame * 1.1 + phase) * 1.9;
    reactionRot = Math.sin(frame * 0.08 + phase) * 0.72 + Math.sin(frame * 1.4) * 0.4 * impactDecay;
    reactionZoom = 0.012 * Math.sin(frame * 0.14);
  } else if (mood === 'noir' || mood === 'loop') {
    reactionRot = Math.sin(frame * 0.045 + phase) * 0.48 * loopDamp;
    reactionZoom = Math.sin(progress * Math.PI) * 0.018 * loopDamp;
  } else if (mood === 'triumph') {
    reactionRot = interpolate(cutPunch, [0, 1], [0.7 * (sceneIndex % 2 === 0 ? 1 : -1), 0]);
    reactionZoom = Math.sin(progress * Math.PI) * 0.024;
  }

  // Exit push eases smoothly except on final loop scene so repeat connects cleanly
  const exitPush = isLastScene
    ? 0
    : interpolate(frame, [Math.max(0, safeDuration - 7), safeDuration], [0, 0.022], {
        easing: Easing.in(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const finalX = basePanX + driftX + reactionX;
  const finalY = basePanY + driftY + reactionY;

  // Dynamic overscale guarantees frame edges are NEVER visible during large targeted pans
  const minSafeScaleX = 1 + (Math.abs(finalX) * 2) / CANVAS_W + 0.03;
  const minSafeScaleY = 1 + (Math.abs(finalY) * 2) / CANVAS_H + 0.03;
  const rotMargin = 1 + (Math.abs(reactionRot) * Math.PI) / 180 * 0.85;
  const requestedScale = baseZoom * entryScaleBoost + reactionZoom + exitPush;
  const finalScale = Math.max(1.04, requestedScale, minSafeScaleX, minSafeScaleY) * rotMargin;

  // Skip jarring flash on frame 0 and loop bridge so video repeats seamlessly
  const flashPeak =
    isFirstScene || mood === 'loop'
      ? 0
      : mood === 'impact'
        ? 0.25
        : mood === 'tension'
          ? 0.16
          : 0.10;
  const flashOpacity =
    flashPeak > 0
      ? interpolate(frame, [0, 5], [flashPeak, 0], {extrapolateRight: 'clamp'})
      : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#0B132B'}}>
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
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
