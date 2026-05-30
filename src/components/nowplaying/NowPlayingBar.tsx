import React from "react";
import { colors, fonts, spacing } from "../../tokens";
import { useAudioEngineContext } from "../../context/audio";
import { NowPlayingInfo } from "./NowPlayingInfo";
import { PlayerControls } from "./PlayerControls";
import { ProgressBar } from "./ProgressBar";
import { VolumeControl } from "./VolumeControl";
import GlowingCanvasBorder from "../visuals/GlowingCanvasBorder";

export const NowPlayingBar: React.FC = () => {
  const {
    player,
    queue,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
  } = useAudioEngineContext();

  const { currentTrack, isPlaying, currentTime, duration, volume, isMuted } = player;
  const { repeat, shuffle } = queue;

  const hasTrack = currentTrack !== null;
  const progress = duration > 0 ? currentTime / duration : 0;

  const handleSeek = React.useCallback(
    (p: number) => seek(p * duration),
    [seek, duration]
  );

  return (
    <footer
      style={{
        height: spacing.nowPlayingBar,
        minHeight: spacing.nowPlayingBar,
        background: colors.bgPanel,
        borderTop: `1px solid ${hasTrack && isPlaying ? colors.accent : colors.borderSub}`,
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        gap: 16,
        boxShadow: 
          hasTrack && isPlaying
            ? `0 -1px 0 ${colors.accentDim}, 0 -6px 10px ${colors.accentGlow}`
            : "none",
        transition: "box-shadow 0.4s ease",
        fontFamily: fonts.body,
        zIndex: 10,
        position: "relative"
      }}
    >
      {/* Sticky now-playing bar at bottom */}
      <GlowingCanvasBorder hasTrack isPlaying accentColor={colors.accent}/>
      
      {/* LEFT — track info */}
      <NowPlayingInfo track={currentTrack} />

      {/* CENTRE — controls + progress stacked */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          minWidth: 0,
        }}
      >
        <PlayerControls
          isPlaying={isPlaying}
          isShuffle={shuffle}
          repeatMode={repeat}
          hasTrack={hasTrack}
          onPlayPause={togglePlay}
          onPrev={previous}
          onNext={next}
          onToggleShuffle={toggleShuffle}
          onCycleRepeat={cycleRepeatMode}
        />

        <ProgressBar
          progress={progress}
          duration={currentTrack?.duration ?? 0}
          onSeek={handleSeek}
          disabled={!hasTrack}
        />
      </div>

      {/* RIGHT — volume */}
      <VolumeControl
        volume={volume}
        isMuted={isMuted}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
      />
    </footer>
  );
};