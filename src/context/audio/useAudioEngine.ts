import { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerState, Track } from "./types";
import { clamp } from "./utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const DEFAULT_VOLUME = 0.8;

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseAudioEngineReturn {
  player: PlayerState;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyserRef: React.RefObject<AnalyserNode | null>;
  loadTrack: (track: Track, autoPlay?: boolean) => Promise<void>;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  onTrackEnd: (cb: () => void) => void;
  setSinkId: (deviceId: string) => Promise<void>;
}

export function useAudioEngine(): UseAudioEngineReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const trackEndCbRef = useRef<(() => void) | null>(null);
  const sinkIdRef = useRef<string>("");

  const [player, setPlayer] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    isLoading: false,
    duration: 0,
    currentTime: 0,
    volume: DEFAULT_VOLUME,
    isMuted: false,
  });

  // Helper to ensure the audio context isn't suspended by Chromium autoplay policies
  const ensureAudioContextRunning = useCallback(async () => {
    const ctx = audioContextRef.current;
    if (ctx && ctx.state === "suspended") {
      await ctx.resume().catch((err) => console.warn("[AudioEngine] Context resume failed:", err));
    }
  }, []);

  // ── Initialise the Audio element & Audio Graph once ─────────────────────────
  useEffect(() => {
    const audio = new Audio();
    audio.volume = DEFAULT_VOLUME;
    audio.preload = "metadata";
    audioRef.current = audio;

    // ── Electron Audio Graph Initialization ──────────────────────────────────
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    
    // Apply initial sink device immediately if it was already saved
    if (sinkIdRef.current && "setSinkId" in ctx) {
      (ctx as any).setSinkId(sinkIdRef.current).catch((err: any) => {
        console.warn("[AudioEngine] Failed to apply initial context sink:", err);
      });
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256; 

    // Connect nodes: Media Element -> Analyser -> Context Destination (Hardware Output)
    const source = ctx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(ctx.destination);

    audioContextRef.current = ctx;
    analyserRef.current = analyser;
    // ─────────────────────────────────────────────────────────────────────────

    const onTimeUpdate = () => {
      setPlayer((p) => ({ ...p, currentTime: audio.currentTime }));
    };

    const onDurationChange = () => {
      setPlayer((p) => ({ ...p, duration: audio.duration || 0 }));
    };

    const onLoadStart = () => {
      setPlayer((p) => ({ ...p, isLoading: true }));
    };

    const onCanPlay = () => {
      setPlayer((p) => ({ ...p, isLoading: false }));
    };

    const onPlay = () => {
      setPlayer((p) => ({ ...p, isPlaying: true }));
    };

    const onPause = () => {
      setPlayer((p) => ({ ...p, isPlaying: false }));
    };

    const onEnded = () => {
      setPlayer((p) => ({ ...p, isPlaying: false, currentTime: 0 }));
      trackEndCbRef.current?.();
    };

    const onError = () => {
      setPlayer((p) => ({ ...p, isLoading: false, isPlaying: false }));
      console.error("[AudioEngine] Error loading track:", audio.error);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("loadstart", onLoadStart);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      if (audio.src?.startsWith("blob:")) {
        URL.revokeObjectURL(audio.src);
      }
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("loadstart", onLoadStart);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.src = "";

      if (ctx.state !== "closed") {
        ctx.close();
      }
    };
  }, []);

  // ── API ───────────────────────────────────────────────────────────────────

  const setSinkId = useCallback(async (deviceId: string) => {
    sinkIdRef.current = deviceId;
    const ctx = audioContextRef.current;
    
    if (!ctx) {
      console.warn("[AudioEngine] AudioContext not initialized yet.");
      return;
    }

    if (!("setSinkId" in ctx)) {
      console.error("[AudioEngine] AudioContext.setSinkId is not supported in this Electron environment.");
      return;
    }

    try {
      // Route the entire context graph to the target device ID dynamically
      await (ctx as any).setSinkId(deviceId);
      console.log("[AudioEngine] Context output successfully routed to device:", deviceId);
    } catch (err) {
      console.error("[AudioEngine] AudioContext setSinkId failed:", err);
    }
  }, []);

  const loadTrack = useCallback(async (track: Track, autoPlay = true) => {
    const audio = audioRef.current;
    if (!audio) return;

    setPlayer((p) => ({
      ...p,
      currentTrack: track,
      currentTime: 0,
      duration: track.duration ?? 0,
      isLoading: true,
    }));

    try {
      if (audio.src?.startsWith("blob:")) {
        URL.revokeObjectURL(audio.src);
      }

      const buffer = await window.api.readAudioFile(track.path);
      const blob = new Blob([buffer], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);

      audio.src = url;
      audio.currentTime = 0;

      if (autoPlay) {
        audio.addEventListener(
          "canplay",
          () => {
            ensureAudioContextRunning();
            audio.play().catch((err) => {
              console.warn("[AudioEngine] Playback issue:", err);
            });
          },
          { once: true }
        );
      }
    } catch (err) {
      console.error("[AudioEngine] Failed to load track:", err);
      setPlayer((p) => ({ ...p, isLoading: false }));
    }
  }, [ensureAudioContextRunning]);

  const play = useCallback(() => {
    ensureAudioContextRunning();
    audioRef.current?.play().catch((err) => {
      console.warn("[AudioEngine] play() issue:", err);
    });
  }, [ensureAudioContextRunning]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    ensureAudioContextRunning();
    audio.paused ? audio.play().catch(console.warn) : audio.pause();
  }, [ensureAudioContextRunning]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = clamp(seconds, 0, audio.duration || 0);
    audio.currentTime = clamped;
    setPlayer((p) => ({ ...p, currentTime: clamped }));
  }, []);

  const setVolume = useCallback((vol: number) => {
    const audio = audioRef.current;
    const clamped = clamp(vol, 0, 1);
    if (audio) {
      audio.volume = clamped;
      audio.muted = false;
    }
    setPlayer((p) => ({ ...p, volume: clamped, isMuted: false }));
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setPlayer((p) => ({ ...p, isMuted: audio.muted }));
  }, []);

  const onTrackEnd = useCallback((cb: () => void) => {
    trackEndCbRef.current = cb;
  }, []);

  return {
    player,
    audioRef,
    analyserRef,
    loadTrack,
    play,
    pause,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    onTrackEnd,
    setSinkId,
  };
}