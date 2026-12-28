export type BadgeColor = 'yellow' | 'blue' | 'red' | 'emerald';

export type HighlightColor = 'yellow' | 'blue';

export type CameraMood = 'calm' | 'tension' | 'impact' | 'triumph';

export interface CameraPreset {
  zoomFrom: number;
  zoomTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
}

export type SceneType =
  | 'storm_fall'
  | 'plane_lightning'
  | 'spinning_cabin'
  | 'abyss_descent'
  | 'treetop_impact'
  | 'jungle_wakeup'
  | 'one_sandal'
  | 'father_flashback'
  | 'stream_walk'
  | 'caiman_river'
  | 'night_storm_jungle'
  | 'canoe_hut'
  | 'fishermen_rescue'
  | 'finale_survivor';

export interface SfxCue {
  file: string;
  offsetSec?: number;
  volume?: number;
}

export interface ResolvedSfxCue {
  src: string;
  startSec: number;
  volume: number;
  sceneId: string;
}

export interface BackgroundMusicConfig {
  src: string;
  enabled: boolean;
  volume: number;
  loop?: boolean;
}

export interface SceneTiming {
  id: string;
  sceneType: SceneType;
  text: string;
  badge: string;
  badgeColor: BadgeColor;
  highlightColor: HighlightColor;
  camera: CameraPreset;
  cameraMood?: CameraMood;
  sfx?: SfxCue[];
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
  sceneId: string;
}

export interface TimingData {
  title: string;
  subtitle: string;
  voice: string;
  rate: string;
  audioFile: string;
  hasAudio: boolean;
  backgroundMusic?: BackgroundMusicConfig;
  sfx?: ResolvedSfxCue[];
  fps: number;
  width: number;
  height: number;
  audioDurationSec: number;
  totalDurationSec: number;
  durationInFrames: number;
  wordBoundaryCount: number;
  scenes: SceneTiming[];
  words: WordTiming[];
}
