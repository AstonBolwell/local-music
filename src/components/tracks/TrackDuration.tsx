import React from "react";
import { colors } from "../../tokens";
import { formatDuration } from "../../utils/format";

interface TrackDurationProps {
  seconds: number;
  isActive?: boolean;
}

export const TrackDuration: React.FC<TrackDurationProps> = ({ seconds, isActive }) => {
    return (      
      <span style={{
        fontSize: 13,
        color: isActive ? colors.accent : colors.textMuted,
        minWidth: 40,
        display: "flex",
        alignItems: "center",
        gap: 2,
        width: 40,
        justifyContent: "center",
      }}>
        {formatDuration(seconds)}
      </span>
    );
};