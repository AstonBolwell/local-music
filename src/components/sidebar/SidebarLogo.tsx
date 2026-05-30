import React from "react";
import { colors, fonts } from "../../tokens";

interface SidebarLogoProps {
  collapsed?: boolean;
  onClick?: () => void;
}

export const SidebarLogo: React.FC<SidebarLogoProps> = ({
  collapsed,
  onClick,
}) => {
  return (
    <div
      style={{
        padding: "16px 0px",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",

        gap: 10,

        transition: "padding 0.2s ease",
      }}
    >
      {/* ICON (never moves) */}
      <div
        style={{
          width: 60, // matches collapsed sidebar width feel
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <div
          onClick={onClick}
          style={{
            width: 32,
            height: 32,
            cursor: "pointer",
          }}
        >
          <img
            src="icon_1024.png"
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              borderRadius: "100%",
              boxShadow: `0 0 6px ${colors.accent}`,
            }}
          />
        </div>
      </div>

      {/* TEXT (always mounted, just animates) */}
      <div
        style={{
          overflow: "hidden",

          opacity: collapsed ? 0 : 1,
          transform: collapsed ? "translateX(-8px)" : "translateX(0px)",

          maxWidth: collapsed ? 0 : 200,

          transition:
            "opacity 0.18s ease, transform 0.2s ease, max-width 0.25s ease",

          whiteSpace: "nowrap",
          pointerEvents: collapsed ? "none" : "auto",
        }}
      >
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 22,
            color: colors.textPrimary,
            letterSpacing: "0.08em",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          MYLIB
        </div>

        <div
          style={{
            fontSize: 9,
            color: colors.accent,
            letterSpacing: "0.2em",
            fontWeight: 700,
            textTransform: "uppercase",
            lineHeight: 1.4,
            marginTop: 2,
            whiteSpace: "nowrap",
          }}
        >
          IT'S YOUR MUSIC
        </div>
      </div>
    </div>
  );
};