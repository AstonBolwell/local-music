import React, { useState } from "react";
import { colors, radii } from "../../tokens";
import { TrackData } from "../../../types/track.types";
import { AlbumArt } from "../common/AlbumArt";
import { useContextMenu } from "../../context/ContextMenuContext";
import { Folder } from "lucide-react";

interface NowPlayingInfoProps {
  track: TrackData | null;
}

export const NowPlayingInfo: React.FC<NowPlayingInfoProps> = ({ track }) => {

  const [hovered, setHovered] = useState(false);
  const { open, close, isOpen } = useContextMenu();

  if (!track) {
    return (
      <div
        style={{
          width: 220,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <AlbumArt />

        <div
          style={{
            color: colors.textMuted,
            fontSize: 13,
          }}
        >
          Nothing playing
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 220,
        display: "flex",
        alignItems: "center",
        gap: 12,
        overflow: "hidden",
        borderRadius: radii.md,
        background: hovered ? colors.bgHover : "transparent",
        transition: "background 0.2s ease",
        cursor: "pointer"
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={(e) => {
        e.stopPropagation();
        if (isOpen) {
          close();
        } else {
          const rect = e.currentTarget.getBoundingClientRect();
          open({
            anchor: "BOTTOM_LEFT",
            x: rect.left,
            y: rect.top,
            anchorOffsetY: 4,
            items: [
              {
                id: "showinfolder",
                label: "Show in Explorer",
                icon: <Folder size={13}/>,
                onSelect: () => {
                  window.api.showInExplorer(track.path)
                }
              }
            ]
          });
        }
      }}
    >
      <AlbumArt artwork={track.artwork} />

      <div
        style={{
          overflow: "hidden",
          flex: 1,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: colors.textPrimary,

            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {track.title}
        </div>

        <div
          style={{
            fontSize: 11,
            color: colors.textSecondary,

            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",

            marginTop: 2,
          }}
        >
          {track.artist}
        </div>
      </div>
    </div>
  );
};