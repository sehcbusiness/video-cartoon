import React from 'react';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import timingJson from './data/timing.json';
import {CameraFrame} from './components/CameraFrame';
import {InfoPill} from './components/InfoPill';
import {KaraokeCaptions} from './components/KaraokeCaptions';
import {getSceneCameraMood, SceneRenderer} from './components/Scenes';
import type {TimingData} from './types';

const timing = timingJson as TimingData;

const {fontFamily} = loadFont('normal', {
  weights: ['700', '800', '900'],
  subsets: ['latin'],
});

export const StoryVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const currentTimeSec = frame / fps;

  const activeScene =
    timing.scenes.find(
      (scene) => currentTimeSec >= scene.startSec && currentTimeSec < scene.endSec
    ) ?? timing.scenes[timing.scenes.length - 1];

  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));
  const sfxCues = timing.sfx ?? [];

  return (
    <AbsoluteFill style={{backgroundColor: '#0B132B', overflow: 'hidden'}}>
      {/* Continuous Edge TTS Narration — NO background music */}
      {timing.hasAudio && <Audio src={staticFile(timing.audioFile)} volume={1.0} />}

      {/* Event-driven balanced SFX library (public/sfx/*.mp3) */}
      {sfxCues.map((cue, idx) => (
        <Sequence
          key={`sfx-${idx}-${cue.src}-${cue.startSec}`}
          from={Math.max(0, Math.round(cue.startSec * fps))}
          layout="none"
          name={`sfx-${cue.sceneId}-${cue.event ?? idx}`}
        >
          <Audio src={staticFile(cue.src)} volume={Math.min(0.36, Math.max(0, cue.volume))} />
        </Sequence>
      ))}

      {/* 2D Noir-Comic Animated Scenes */}
      {timing.scenes.map((scene, index) => {
        const startFrame = Math.round(scene.startSec * fps);
        const endFrame =
          index === timing.scenes.length - 1
            ? durationInFrames
            : Math.max(startFrame + 1, Math.round(scene.endSec * fps));
        const sceneDuration = Math.max(1, endFrame - startFrame);

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={sceneDuration}
            name={scene.id}
          >
            <SceneWrapper
              scene={scene}
              sceneIndex={index}
              totalScenes={timing.scenes.length}
              sceneDuration={sceneDuration}
              fps={fps}
              fontFamily={fontFamily}
            />
          </Sequence>
        );
      })}

      {/* Top & bottom subtle noir vignette for depth and crisp subtitle readability */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 360,
          background: 'linear-gradient(180deg, rgba(6,10,22,0.58) 0%, rgba(6,10,22,0) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 820,
          background:
            'linear-gradient(0deg, rgba(6,10,22,0.82) 0%, rgba(6,10,22,0.45) 55%, rgba(6,10,22,0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Centered Karaoke Subtitles with Highlighted Active Word */}
      <KaraokeCaptions
        words={timing.words}
        currentTimeSec={currentTimeSec}
        highlightColor={activeScene.highlightColor}
        fontFamily={fontFamily}
        fps={fps}
      />

      {/* Top Retention Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 64,
          right: 64,
          height: 14,
          borderRadius: 999,
          backgroundColor: 'rgba(11, 19, 43, 0.72)',
          border: '3px solid #0F1117',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #FFD60A 0%, #FFB703 70%, #E63946 100%)',
            borderRadius: 999,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const SceneWrapper: React.FC<{
  scene: TimingData['scenes'][number];
  sceneIndex: number;
  totalScenes: number;
  sceneDuration: number;
  fps: number;
  fontFamily: string;
}> = ({scene, sceneIndex, totalScenes, sceneDuration, fps, fontFamily}) => {
  const localFrame = useCurrentFrame();
  const mood = scene.cameraMood ?? getSceneCameraMood(scene.sceneType);

  return (
    <AbsoluteFill>
      <CameraFrame
        camera={scene.camera}
        mood={mood}
        sceneIndex={sceneIndex}
        isFirstScene={sceneIndex === 0}
        isLastScene={sceneIndex === totalScenes - 1}
        frame={localFrame}
        fps={fps}
        durationInFrames={sceneDuration}
      >
        <SceneRenderer
          sceneType={scene.sceneType}
          frame={localFrame}
          fps={fps}
          durationInFrames={sceneDuration}
        />
      </CameraFrame>

      {/* Date / Chapter / Key Stat Pill */}
      <InfoPill
        label={scene.badge}
        chapter={scene.chapter}
        color={scene.badgeColor}
        frame={localFrame}
        fps={fps}
        fontFamily={fontFamily}
      />
    </AbsoluteFill>
  );
};
