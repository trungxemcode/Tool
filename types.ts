export interface GeneratedImage {
  url: string;
  angle: number;
  timestamp: number;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface Rotation3DState {
  azimuth: number;   // 0-360 (Góc xoay ngang)
  elevation: number; // -90 đến 90 (Góc ngẩng/cúi)
}

export interface KnobProps {
  value: Rotation3DState;
  onChange: (value: Rotation3DState) => void;
  size?: number;
}

export type QualityMode = 'standard' | 'hd';
export type BackgroundMode = 'white' | 'black' | 'gray' | 'studio';

export interface GenerationOptions {
  hasShadow: boolean;
  quality: QualityMode;
  background: BackgroundMode;
}
