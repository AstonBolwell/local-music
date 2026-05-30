// ─── Track ────────────────────────────────────────────────────────────────────

    import { TrackData } from "../../../types/track.types";
import { AudioDeviceControls } from "./useAudioDevices";
    export type Track = TrackData;
  
  // ─── Queue ────────────────────────────────────────────────────────────────────
  
  export enum RepeatMode {
    None = "none",
    All = "all",
    One = "one",
  }
  
  export enum ShuffleMode {
    Off = "off",
    On = "on",
  }
  
  
  export interface QueueState {
    /** The original unshuffled order */
    source: Track[];
    /** The active playback order (may be shuffled) */
    order: Track[];
    /** Index into `order` for the current track */
    index: number;
    repeat: RepeatMode;
    shuffle: ShuffleMode;
    /** Unique track IDs played, in order — used for "previous" history */
    history: string[];

    playTrigger: number;
  }
  
  // ─── Player ───────────────────────────────────────────────────────────────────
  
  export interface PlayerState {
    currentTrack: Track | null;
    isPlaying: boolean;
    isLoading: boolean;
    duration: number;
    currentTime: number;
    volume: number;   // 0–1
    isMuted: boolean;
  }
  
  // ─── Context shape ────────────────────────────────────────────────────────────
  
  export interface AudioEngineContextValue {
    // ── Player state ────────────────────────────────────────────────────────────
    player: PlayerState;
    analyser: any;
  
    // ── Queue state ─────────────────────────────────────────────────────────────
    queue: QueueState;
    
    devices: AudioDeviceControls;
  
    // ── Playback controls ───────────────────────────────────────────────────────
    play: (track?: Track) => void;
    pause: () => void;
    togglePlay: () => void;
    seek: (seconds: number) => void;
    setVolume: (volume: number) => void;
    toggleMute: () => void;
  
    // ── Navigation ──────────────────────────────────────────────────────────────
    next: () => void;
    previous: () => void;
  
    // ── Queue management ────────────────────────────────────────────────────────
    loadQueue: (tracks: Track[], startIndex?: number) => void;
    addToQueue: (track: Track) => void;
    removeFromQueue: (trackId: string) => void;
    clearQueue: () => void;
    jumpTo: (index: number) => void;
    moveInQueue: (fromIndex: number, toIndex: number) => void;
  
    // ── Modes ───────────────────────────────────────────────────────────────────
    setRepeatMode: (mode: RepeatMode) => void;
    setShuffleMode: (mode: ShuffleMode) => void;
    cycleRepeatMode: () => void;
    toggleShuffle: () => void;
  }