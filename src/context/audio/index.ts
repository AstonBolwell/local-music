// ─── Public API ───────────────────────────────────────────────────────────────
// Import everything your UI needs from this single entry point.

// Context + hooks
export {
    AudioEngineProvider,
    useAudioEngineContext,
    usePlayer,
    useAudioQueue,
  } from "./AudioEngineContext";
  
  // Low-level hooks (use directly only if you need to compose a custom provider)
  export { useAudioEngine } from "./useAudioEngine";
  export { useQueue } from "./useQueue";
  export { useAnalyser } from "./AudioEngineContext"
  
  // Types
  export type {
    Track,
    PlayerState,
    QueueState,
    AudioEngineContextValue,
  } from "../audio/types";
  export { RepeatMode, ShuffleMode } from "../audio/types";
  
  // Utilities
  export { formatTime, clamp, shuffleArray } from "./utils";