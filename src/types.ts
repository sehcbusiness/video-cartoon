export type BadgeColor = 'yellow' | 'blue' | 'red' | 'emerald';

export type HighlightColor = 'yellow' | 'blue' | 'red' | 'emerald';

export type CameraMood = 'calm' | 'tension' | 'impact' | 'triumph' | 'noir' | 'loop';

export interface CameraPreset {
  zoomFrom: number;
  zoomTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
}

export type SceneType =
  | 'airport_clock'
  | 'phone_call'
  | 'vault_blueprint'
  | 'crew_planning'
  | 'inside_man'
  | 'cargo_truck'
  | 'masked_breach'
  | 'vault_doors'
  | 'guards_tied'
  | 'cash_stacks'
  | 'silent_escape'
  | 'morning_alarm'
  | 'evidence_board'
  | 'luxury_cars'
  | 'reckless_spending'
  | 'fbi_surveillance'
  | 'domino_fall'
  | 'golden_handcuffs'
  | 'vanished_cash'
  | 'loop_bridge';

export interface SfxCue {
  file: string;
  offsetSec?: number;
  volume?: number;
  event?: string;
}

export interface ResolvedSfxCue {
  src: string;
  startSec: number;
  volume: number;
  sceneId: string;
  event?: string;
}

export interface SceneTiming {
  id: string;
  sceneType: SceneType;
  text: string;
  badge: string;
  badgeColor: BadgeColor;
  highlightColor: HighlightColor;
  chapter?: string;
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
  loopSeamless?: boolean;
  audioProcessing?: {
    leadTrimmedSec: number;
    leadKeepSec: number;
    tailKeepSec: number;
    internalSilence?: {
      method: string;
      detectedCount?: number;
      shortenedCount?: number;
      removedSec?: number;
      thresholdDb?: number;
      minSilenceSec?: number;
      keepSilenceSec?: number;
      newDurationSec?: number | null;
    };
  };
  sfx: ResolvedSfxCue[];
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
