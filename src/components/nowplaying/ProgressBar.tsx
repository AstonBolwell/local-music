// ProgressBar.tsx

import React from "react";
import { colors } from "../../tokens";
import { formatDuration } from "../../utils/format";
import { Slider } from "../common/Slider";
import { SliderTooltip } from "../common/SliderTooltip";

interface ProgressBarProps {
  progress: number;
  duration: number;
  onSeek: (progress: number) => void;
  disabled?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  duration,
  onSeek,
  disabled = false,
}) => {
  const [hoverValue, setHoverValue] = React.useState(0);

  const elapsed = duration * progress;
  const remaining = duration - elapsed;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        width: "100%",
        userSelect: "none",
      }}
    >
      {/* Elapsed */}
      <span
        style={{
          fontSize: 11,
          color: colors.textMuted,
          minWidth: 32,
          textAlign: "right",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {formatDuration(elapsed)}
      </span>

      <Slider
        value={progress}
        onCommit={onSeek}
        disabled={disabled}
        thumbSize={11}
        onHoverValueChange={setHoverValue}
        hitboxModifier={3}
        overlay={({ hovered }) => (
          <SliderTooltip visible={hovered && !disabled} value={hoverValue}>
            {formatDuration(duration * hoverValue)}
          </SliderTooltip>
        )}
      />

      {/* Remaining */}
      <span
        style={{
          fontSize: 11,
          color: colors.textMuted,
          minWidth: 32,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        -{formatDuration(remaining)}
      </span>
    </div>
  );
};