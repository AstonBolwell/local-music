import React from "react";
import { colors, radii } from "../../tokens";
import { RepeatMode, ShuffleMode } from "../../context/audio";

import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { Tooltip } from "../common/Tooltip";

interface PlayerControlsProps {
  isPlaying: boolean;
  isShuffle: ShuffleMode;
  repeatMode: RepeatMode;
  hasTrack: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
}

// ── small secondary button (shuffle / repeat) ────────────────────────────────
interface SecondaryBtnProps {
  onClick: () => void;
  active: boolean;
  title?: string;
  children: React.ReactNode;
  disabled?: boolean;
}

const SecondaryBtn: React.FC<SecondaryBtnProps> = ({
  onClick, active, title, children, disabled,
}) => {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "none",
        border: "none",
        cursor: disabled ? "default" : "pointer",
        color: active ? colors.accentBright : hovered ? colors.textPrimary : colors.textSecondary,
        paddingTop: 4,
        borderRadius: radii.sm,
        transition: "color 0.15s ease",
        opacity: disabled ? 0.3 : 1,
        position: "relative",
      }}
    >
      {children}
      {active && (
        <span
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            transform: "translateX(-50%)",
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: colors.accent,
            display: "block",
          }}
        />
      )}
    </button>
  );
};

// ── skip button (prev / next) ────────────────────────────────────────────────
interface SkipBtnProps {
  onClick: () => void;
  title?: string;
  children: React.ReactNode;
  disabled?: boolean;
}

const SkipBtn: React.FC<SkipBtnProps> = ({ onClick, title, children, disabled }) => {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "none",
        border: "none",
        cursor: disabled ? "default" : "pointer",
        color: hovered && !disabled ? colors.textPrimary : colors.textSecondary,
        transition: "color 0.15s ease",
        opacity: disabled ? 0.3 : 1,
        display: "flex",
        alignItems: "center",
      }}
    >
      {children}
    </button>
  );
};

// ── big play/pause button ─────────────────────────────────────────────────────
interface PlayBtnProps {
  isPlaying: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const PlayBtn: React.FC<PlayBtnProps> = ({ isPlaying, onClick, disabled }) => {
  const [hovered, setHovered] = React.useState(false);
  return (
    <Tooltip content={isPlaying ? "Pause" : "Play"}>
      <button
        onClick={onClick}
        disabled={disabled}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "none",
          cursor: disabled ? "default" : "pointer",
          background: disabled
            ? colors.accentGlow
            : hovered
            ? colors.accentGlowMd
            : colors.accentGlow,
          color: colors.accent,
          display: "flex",
          alignItems: "center",
          paddingTop: 1,
          justifyContent: "center",
          transition: "background 0.15s ease, transform 0.1s ease",
          transform: hovered && !disabled ? "scale(1.06)" : "scale(1)",
          boxShadow: disabled ? "none" : `0 0 16px ${colors.accentGlowMd}`,
          opacity: disabled ? 0.4 : 1,
          flexShrink: 0,
        }}
      >
        {isPlaying
          ? <Pause size={22} fill={colors.accent} absoluteStrokeWidth strokeWidth={0} />
          : <Play size={22} fill={colors.accent} />}
      </button>
    </Tooltip>
  );
};

// ── repeat icon helper ────────────────────────────────────────────────────────
function RepeatIcon({ mode }: { mode: RepeatMode }) {
  if (mode === RepeatMode.One) return <Repeat1 size={16} />;
  return <Repeat size={16} />;
}

// ── main export ───────────────────────────────────────────────────────────────
export const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  isShuffle,
  repeatMode,
  hasTrack,
  onPlayPause,
  onPrev,
  onNext,
  onToggleShuffle,
  onCycleRepeat,
}) => {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Tooltip content={`Shuffle: ${isShuffle === ShuffleMode.On ? "on" : "off"}`}>
        <SecondaryBtn
          onClick={onToggleShuffle}
          active={isShuffle === ShuffleMode.On}
          disabled={!hasTrack}
        >
          <Shuffle size={16} />
        </SecondaryBtn>
      </Tooltip>

      <Tooltip content="Previous">
        <SkipBtn onClick={onPrev} disabled={!hasTrack}>
          <SkipBack size={18} />
        </SkipBtn>
      </Tooltip>

      <PlayBtn isPlaying={isPlaying} onClick={onPlayPause} disabled={!hasTrack} />

      <Tooltip content="Next">
        <SkipBtn onClick={onNext} title="Next" disabled={!hasTrack}>
          <SkipForward size={18} />
        </SkipBtn>
      </Tooltip>

      <Tooltip content={`Repeat: ${repeatMode}`}>
        <SecondaryBtn
          onClick={onCycleRepeat}
          active={repeatMode !== RepeatMode.None}
          disabled={!hasTrack}
        >
          <RepeatIcon mode={repeatMode} />
        </SecondaryBtn>
      </Tooltip>
    </div>
  );
};