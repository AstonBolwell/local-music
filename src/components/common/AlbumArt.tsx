// AlbumArt.tsx

import React, { useMemo } from "react";
import { Disc3 } from "lucide-react";
import { colors, radii } from "../../tokens";
import { TrackArtwork } from "../../../types/track.types";

interface AlbumArtProps {
  artwork?: TrackArtwork | null;

  size?: number | "fill";

  borderRadius?: number | string;

  shadow?: boolean;

  className?: string;
}

export const AlbumArt: React.FC<AlbumArtProps> = ({
  artwork,

  size = 48,

  borderRadius = radii.md,

  shadow = true,

  className,
}) => {
    const artworkUrl = useMemo(() => {
        if (!artwork) return null;

        const bytes = new Uint8Array(artwork.data);

        const blob = new Blob(
            [bytes],
            { type: artwork.format }
        );

        return URL.createObjectURL(blob);
    }, [artwork]);

  const containerStyle: React.CSSProperties = {
    width: size === "fill" ? "100%" : size,
    aspectRatio: 1,

    borderRadius,

    flexShrink: 0,

    overflow: "hidden",
    position: "relative",

    border: `1px solid ${colors.border}`,

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    background: artworkUrl
      ? colors.bgCard
      : `linear-gradient(135deg, ${colors.bgActive}, ${colors.bgCard})`,

    boxShadow: shadow
      ? `0 2px 12px rgba(0,0,0,0.5)`
      : undefined,
  };

  if (artworkUrl) {
    return (
      <div
        className={className}
        style={containerStyle}
      >
        <img
          src={artworkUrl}
          alt="Album artwork"
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",

            userSelect: "none",
            pointerEvents: "none",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={containerStyle}
    >
      {/* Icon */}
      <span
        style={{
          opacity: 0.4,
          color: colors.textPrimary,

          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Disc3 size={size === "fill" ? 48 : size * 0.6}/>
      </span>

      {/* Accent shimmer */}
      <div
        style={{
          position: "absolute",
          inset: 0,

          background: `linear-gradient(
            135deg,
            ${colors.accentGlowMd},
            transparent
          )`,
        }}
      />
    </div>
  );
};