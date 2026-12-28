import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import type {CameraPreset} from '../types';

export interface CameraFrameProps {
  camera: CameraPreset;
  frame: number;
  fps: number;
  durationInFrames: number;
  children: React.ReactNode;
}

export const CameraFrame: React.FC<CameraFrameProps> = ({
  camera,
  frame,
  fps,
  durationInFrames,
  children,
}) => {
  const safeDuration = Math.max(1, durationInFrames - 1);

  const zoom = interpolate(frame, [0, safeDuration], [camera.zoomFrom, camera.zoomTo], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const panX = interpolate(frame, [0, safeDuration], [camera.panXFrom, camera.panXTo], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const panY = interpolate(frame, [0, safeDuration], [camera.panYFrom, camera.panYTo], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle snappy cut punch-in on entry
  const cutPunch = spring({
    frame,
    fps,
    config: {damping: 14, stiffness: 200},
  });
  const entryScaleBoost = interpolate(cutPunch, [0, 1], [1.045, 1]);

  // Brief bright comic flash on cut
  const flashOpacity = interpolate(frame, [0, 5], [0.22, 0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#141414'}}>
      <div
        style={{
          width: 1080,
          height: 1920,
          transformOrigin: 'center center',
          transform: `translate(${panX}px, ${panY}px) scale(${zoom * entryScaleBoost})`,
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
