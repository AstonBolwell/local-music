import { useCallback, useReducer } from "react";
import { RepeatMode, ShuffleMode } from "./types";
import type { QueueState, Track } from "./types";
import { shuffleArray, shuffleWithPin, findTrackIndex, reorder } from "./utils";

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_STATE: QueueState = {
  source: [],
  order: [],
  index: -1,
  repeat: RepeatMode.None,
  shuffle: ShuffleMode.Off,
  history: [],
  playTrigger: 0,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD_QUEUE"; tracks: Track[]; startIndex: number }
  | { type: "ADD_TRACK"; track: Track }
  | { type: "REMOVE_TRACK"; trackId: string }
  | { type: "CLEAR_QUEUE" }
  | { type: "JUMP_TO"; index: number }
  | { type: "MOVE_TRACK"; from: number; to: number }
  | { type: "ADVANCE"; direction: "next" | "prev" }
  | { type: "SET_REPEAT"; mode: RepeatMode }
  | { type: "SET_SHUFFLE"; mode: ShuffleMode }
  | { type: "PUSH_HISTORY"; trackId: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildOrder(tracks: Track[], shuffle: ShuffleMode, currentTrack?: Track): Track[] {
  if (shuffle === ShuffleMode.On) {
    return currentTrack ? shuffleWithPin(tracks, currentTrack) : shuffleArray(tracks);
  }
  return [...tracks];
}

function resolveNextIndex(state: QueueState): number {
  const { order, index, repeat } = state;
  const last = order.length - 1;

  if (repeat === RepeatMode.One) return index;

  if (index < last) return index + 1;

  // At the end of the queue
  if (repeat === RepeatMode.All) return 0;

  return -1; // stop
}

function resolvePrevIndex(state: QueueState): number {
  const { order, index, repeat, history } = state;

  // Walk back through unique-track history when available
  if (history.length > 1) {
    const prevId = history[history.length - 2];
    const prevIdx = findTrackIndex(order, prevId);
    if (prevIdx !== -1) return prevIdx;
  }

  if (index > 0) return index - 1;
  if (repeat === RepeatMode.All) return order.length - 1;
  return 0; // stay at start
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

function queueReducer(state: QueueState, action: Action): QueueState {
  switch (action.type) {
    case "LOAD_QUEUE": {
      const order = buildOrder(action.tracks, state.shuffle);
      const startTrack = action.tracks[action.startIndex];
      const orderIndex = startTrack ? findTrackIndex(order, startTrack.id) : 0;
      return {
        ...state,
        source: action.tracks,
        order,
        index: Math.max(0, orderIndex),
        history: startTrack ? [startTrack.id] : [],
      };
    }

    case "ADD_TRACK": {
      const newSource = [...state.source, action.track];
      // Append to order too (respects current shuffle state by just appending)
      const newOrder = [...state.order, action.track];
      return { ...state, source: newSource, order: newOrder };
    }

    case "REMOVE_TRACK": {
      const newSource = state.source.filter((t) => t.id !== action.trackId);
      const newOrder = state.order.filter((t) => t.id !== action.trackId);
      const removedBeforeCurrent =
        findTrackIndex(state.order, action.trackId) < state.index;
      const newIndex = removedBeforeCurrent
        ? Math.max(0, state.index - 1)
        : Math.min(state.index, newOrder.length - 1);
      return { ...state, source: newSource, order: newOrder, index: newIndex };
    }

    case "CLEAR_QUEUE":
      return { ...INITIAL_STATE };

    case "JUMP_TO": {
      const target = state.order[action.index];
      return {
        ...state,
        index: action.index,
        history: target
          ? [...state.history, target.id]
          : state.history,
      };
    }

    case "MOVE_TRACK": {
      const newOrder = reorder(state.order, action.from, action.to);
      const currentId = state.order[state.index]?.id;
      const newIndex = currentId ? findTrackIndex(newOrder, currentId) : state.index;
      return { ...state, order: newOrder, index: newIndex };
    }

    case "ADVANCE": {
      const newIndex =
        action.direction === "next"
          ? resolveNextIndex(state)
          : resolvePrevIndex(state);

      if (newIndex === -1) return { ...state, index: -1 }; // queue ended

      const track = state.order[newIndex];
      const lastHistoryId = state.history[state.history.length - 1];
      const newHistory =
      action.direction === "next" && track
        ? track.id !== lastHistoryId
          ? [...state.history, track.id]  // new unique track — append
          : state.history                 // same as last entry — skip
        : state.history.slice(0, -1);     // going prev — pop

      return { ...state, index: newIndex, history: newHistory, playTrigger: state.playTrigger + 1 };
    }

    case "SET_REPEAT":
      return { ...state, repeat: action.mode };

    case "SET_SHUFFLE": {
      const current = state.order[state.index];
      const newOrder =
        action.mode === ShuffleMode.On
          ? buildOrder(state.source, ShuffleMode.On, current)
          : [...state.source];
      const newIndex = current ? findTrackIndex(newOrder, current.id) : 0;
      return { ...state, shuffle: action.mode, order: newOrder, index: newIndex };
    }

    case "PUSH_HISTORY":
      return { ...state, history: [...state.history, action.trackId] };

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseQueueReturn {
  queue: QueueState;
  currentTrack: Track | null;
  loadQueue: (tracks: Track[], startIndex?: number) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  jumpTo: (index: number) => void;
  moveInQueue: (from: number, to: number) => void;
  advance: (direction: "next" | "prev") => void;
  setRepeatMode: (mode: RepeatMode) => void;
  setShuffleMode: (mode: ShuffleMode) => void;
  cycleRepeatMode: () => void;
  toggleShuffle: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
}

export function useQueue(): UseQueueReturn {
  const [queue, dispatch] = useReducer(queueReducer, INITIAL_STATE);

  const currentTrack = queue.order[queue.index] ?? null;

  const hasNext = (() => {
    if (queue.repeat === RepeatMode.All || queue.repeat === RepeatMode.One) return true;
    return queue.index < queue.order.length - 1;
  })();

  const hasPrevious = queue.index > 0 || queue.history.length > 1;

  const loadQueue = useCallback((tracks: Track[], startIndex = 0) => {
    dispatch({ type: "LOAD_QUEUE", tracks, startIndex });
  }, []);

  const addToQueue = useCallback((track: Track) => {
    dispatch({ type: "ADD_TRACK", track });
  }, []);

  const removeFromQueue = useCallback((trackId: string) => {
    dispatch({ type: "REMOVE_TRACK", trackId });
  }, []);

  const clearQueue = useCallback(() => {
    dispatch({ type: "CLEAR_QUEUE" });
  }, []);

  const jumpTo = useCallback((index: number) => {
    dispatch({ type: "JUMP_TO", index });
  }, []);

  const moveInQueue = useCallback((from: number, to: number) => {
    dispatch({ type: "MOVE_TRACK", from, to });
  }, []);

  const advance = useCallback((direction: "next" | "prev"): void => {
    dispatch({ type: "ADVANCE", direction });
  }, []);

  const setRepeatMode = useCallback((mode: RepeatMode) => {
    dispatch({ type: "SET_REPEAT", mode });
  }, []);

  const setShuffleMode = useCallback((mode: ShuffleMode) => {
    dispatch({ type: "SET_SHUFFLE", mode });
  }, []);

  const cycleRepeatMode = useCallback(() => {
    const next: Record<RepeatMode, RepeatMode> = {
      [RepeatMode.None]: RepeatMode.All,
      [RepeatMode.All]: RepeatMode.One,
      [RepeatMode.One]: RepeatMode.None,
    };
    dispatch({ type: "SET_REPEAT", mode: next[queue.repeat] });
  }, [queue.repeat]);

  const toggleShuffle = useCallback(() => {
    dispatch({
      type: "SET_SHUFFLE",
      mode: queue.shuffle === ShuffleMode.Off ? ShuffleMode.On : ShuffleMode.Off,
    });
  }, [queue.shuffle]);

  return {
    queue,
    currentTrack,
    loadQueue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    jumpTo,
    moveInQueue,
    advance,
    setRepeatMode,
    setShuffleMode,
    cycleRepeatMode,
    toggleShuffle,
    hasNext,
    hasPrevious,
  };
}