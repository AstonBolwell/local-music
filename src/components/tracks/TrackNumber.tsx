import React from "react";
import { colors } from "../../tokens";
import { Play } from "lucide-react";

interface TrackNumberProps {
  index: number;
  hovered: boolean;
  isActive: boolean;
  isPlaying: boolean;
}

export const TrackNumber: React.FC<TrackNumberProps> = ({
  index,
  hovered,
  isActive,
  isPlaying,
}) => {
  return (
    <div
      style={{
        width: 36,
        height: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderRadius: 6,
        marginLeft: -10
      }}
    >
      {isActive ? (
        isPlaying ? (
          <span style={{ color: colors.textPrimary, paddingTop: 2 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                width: 40,
                justifyContent: "center",
              }}
            >
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 3,
                    height: 10,
                    borderRadius: 2,
                    background: colors.accent,
                    transform: "scaleY(0.3)",
                    animation: `ember-bar-bounce 0.7s ease-in-out ${i * 0.15}s infinite alternate`,
                  }}
                />
              ))}
              <style>{`
                @keyframes ember-bar-bounce {
                  from { transform: scaleY(0.3); }
                  to   { transform: scaleY(1); }
                }
              `}</style>
            </div>
          </span>
        ) : (
          <span
            style={{
              fontSize: 12,
              color: colors.accent,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {index + 1}
          </span>
        )
      ) : hovered ? (
        <span style={{ color: colors.textPrimary, paddingTop: 2}}>
          <Play size={14}/>
        </span>
      ) : (
        <span
          style={{
            fontSize: 12,
            color: colors.textMuted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {index + 1}
        </span>
      )}
    </div>
  );
};