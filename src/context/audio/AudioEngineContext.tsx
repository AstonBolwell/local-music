import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { useAudioEngine } from "./useAudioEngine";
import { useQueue } from "./useQueue";
import type { AudioEngineContextValue, Track } from "./types";
import { useAudioDevices } from "./useAudioDevices";

// ─── Context ─────────────────────────────────────────────────────────────────

const AudioEngineContext = createContext<AudioEngineContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface AudioEngineProviderProps {
  children: React.ReactNode;
}

export function AudioEngineProvider({ children }: AudioEngineProviderProps) {
  const engine = useAudioEngine();
  const queueHook = useQueue();
  const deviceControls = useAudioDevices(engine.setSinkId);

  // ── IPC media key listeners ───────────────────────────────────────────────
  // Refs ensure listeners always call the latest callback without needing to
  // be re-registered every time queue state changes (avoids stale closures).
  const nextRef = React.useRef<() => void>(() => {});
  const previousRef = React.useRef<() => void>(() => {});
  const togglePlayRef = React.useRef<() => void>(() => {});

  useEffect(() => {
    const onPlayPause = () => togglePlayRef.current();
    const onNext      = () => nextRef.current();
    const onPrev      = () => previousRef.current();

    window.ipcRenderer.on("media:play-pause", onPlayPause);
    window.ipcRenderer.on("media:next",       onNext);
    window.ipcRenderer.on("media:prev",       onPrev);

    return () => {
      window.ipcRenderer.removeAllListeners("media:play-pause");
      window.ipcRenderer.removeAllListeners("media:next");
      window.ipcRenderer.removeAllListeners("media:prev");
    };
  }, []); // intentionally empty — refs keep callbacks fresh

  // ── Wire track-end → queue advance ────────────────────────────────────────
  useEffect(() => {
    engine.onTrackEnd(() => {
      queueHook.advance("next");
    });
  }, [engine, queueHook]);

  // ── Sync queue's currentTrack → engine whenever the index changes ─────────
  const prevTrackId = React.useRef<string | null>(null);
  useEffect(() => {
    const track = queueHook.currentTrack;
    if (!track) return;
    const isInitialLoad = engine.player.currentTrack === null;
    prevTrackId.current = track.id;
    engine.loadTrack(track, !isInitialLoad);
  }, [queueHook.queue.playTrigger]);

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Play an explicit track, or resume the current one. */
  const play = useCallback(
    (track?: Track) => {
      if (track) {
        // If the track is already in the queue, jump to it; otherwise just load.
        const idx = queueHook.queue.order.findIndex((t) => t.id === track.id);
        if (idx !== -1) {
          queueHook.jumpTo(idx);
        }
        engine.loadTrack(track, true);
      } else {
        engine.play();
      }
    },
    [engine, queueHook]
  );

  const next = useCallback(() => {
    queueHook.advance("next");
  }, [queueHook]);

  const previous = useCallback(() => {
    const audio = engine.audioRef.current;
    // If more than 3 s into the track, restart instead of going back.
    if (audio && audio.currentTime > 3) {
      engine.seek(0);
      return;
    }
    queueHook.advance("prev");
  }, [engine, queueHook]);

  const loadQueue = useCallback(
    (tracks: Track[], startIndex = 0) => {
      queueHook.loadQueue(tracks, startIndex);
      const startTrack = tracks[startIndex];
      if (startTrack) {
        engine.loadTrack(startTrack, false);
        prevTrackId.current = startTrack.id;
      }
    },
    [engine, queueHook]
  );

  useEffect(() => { nextRef.current = next; }, [next]);
  useEffect(() => { previousRef.current = previous; }, [previous]);
  useEffect(() => { togglePlayRef.current = engine.togglePlay; }, [engine.togglePlay]);


  // ── Context value (memoised to avoid needless re-renders) ─────────────────
  const value = useMemo<AudioEngineContextValue>(
    () => ({
      player: engine.player,
      analyser: engine.analyserRef,
      queue: queueHook.queue,
      devices: deviceControls,

      play,
      pause: engine.pause,
      togglePlay: engine.togglePlay,
      seek: engine.seek,
      setVolume: engine.setVolume,
      toggleMute: engine.toggleMute,

      next,
      previous,

      loadQueue,
      addToQueue: queueHook.addToQueue,
      removeFromQueue: queueHook.removeFromQueue,
      clearQueue: queueHook.clearQueue,
      jumpTo: (index: number) => {
        queueHook.jumpTo(index);
        const track = queueHook.queue.order[index];
        if (track) engine.loadTrack(track, true);
      },
      moveInQueue: queueHook.moveInQueue,

      setRepeatMode: queueHook.setRepeatMode,
      setShuffleMode: queueHook.setShuffleMode,
      cycleRepeatMode: queueHook.cycleRepeatMode,
      toggleShuffle: queueHook.toggleShuffle,
    }),
    [
      engine.player,
      engine.analyserRef,
      queueHook.queue,
      play,
      engine.pause,
      engine.togglePlay,
      engine.seek,
      engine.setVolume,
      engine.toggleMute,
      next,
      previous,
      loadQueue,
      queueHook.addToQueue,
      queueHook.removeFromQueue,
      queueHook.clearQueue,
      queueHook.jumpTo,
      queueHook.moveInQueue,
      queueHook.setRepeatMode,
      queueHook.setShuffleMode,
      queueHook.cycleRepeatMode,
      queueHook.toggleShuffle,
      deviceControls.devices,
      deviceControls.activeDeviceId,
      deviceControls.selectDevice,
      deviceControls.refreshDevices,
    ]
  );

  return (
    <AudioEngineContext.Provider value={value}>
      {children}
    </AudioEngineContext.Provider>
  );
}

// ─── Consumer hook ────────────────────────────────────────────────────────────

export function useAudioEngineContext(): AudioEngineContextValue {
  const ctx = useContext(AudioEngineContext);
  if (!ctx) {
    throw new Error(
      "useAudioEngineContext must be used inside <AudioEngineProvider>"
    );
  }
  return ctx;
}

// Convenience aliases for focused components that only need a slice
export const useAnalyser = () => useAudioEngineContext().analyser;
export const usePlayer = () => useAudioEngineContext().player;
export const useAudioQueue = () => {
  const ctx = useAudioEngineContext();
  return ctx.queue;
};