import React from "react";
import { colors } from "../../tokens";
import { Dot } from "lucide-react";

interface TrackMetaProps {
  title: string;
  artist: string;
  album?: string;
  isActive?: boolean;
}

export const TrackMeta: React.FC<TrackMetaProps> = ({
  title,
  artist,
  album,
  isActive = false,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        overflow: "hidden",
        flex: 1,
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: 14,
          color: isActive ? colors.accentBright : colors.textPrimary,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          transition: "color 0.15s ease",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 12,
          color: isActive ? colors.accent : colors.textSecondary,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          transition: "color 0.15s ease",
        }}
      >
        {artist}
        {album && artist && (
          <span style={{ display: "inline-block", color: isActive ? colors.accent : colors.textMuted, height: 12, overflow: "hidden"}}> <Dot size={16}/> </span>
        )}
        {album}
      </div>
    </div>
  );
};