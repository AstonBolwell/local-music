import React from "react";
import { colors } from "../../tokens";
import { TrackData } from "../../../types/track.types";
import { TrackNumber } from "./TrackNumber";
import { TrackMeta } from "./TrackMeta";
import { TrackDuration } from "./TrackDuration";
import { AlbumArt } from "../common/AlbumArt";

interface TrackRowProps {
  track: TrackData;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  onPlay: (track: TrackData) => void;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  index,
  isActive,
  isPlaying,
  onPlay,
}) => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onPlay(track)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "4px 16px",
        background: isActive
          ? colors.accentGlow
          : hovered
          ? colors.bgHover
          : "transparent",
        transition: "background 0.1s ease",
        cursor: "pointer",
        userSelect: "none",
        borderLeft: isActive
          ? `4px solid ${colors.accent}`
          : "4px solid transparent",
      }}
    >
      <TrackNumber
        index={index}
        hovered={hovered}
        isActive={isActive}
        isPlaying={isPlaying}
      />
      <AlbumArt artwork={track.artwork} size={32}/>
      <TrackMeta
        title={track.title}
        artist={track.artist}
        album={track.album??undefined}
        isActive={isActive}
      />
      <TrackDuration seconds={track.duration} isActive={isActive} />
    </div>
  );
};