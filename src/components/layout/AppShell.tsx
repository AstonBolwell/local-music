import React from "react";
import { colors, fonts, spacing } from "../../tokens";
import { WindowBar } from "./WindowBar";

interface AppShellProps {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  nowPlayingBar: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  sidebar,
  main,
  nowPlayingBar,
}) => {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",

        background: colors.bg,
        color: colors.textPrimary,
        fontFamily: fonts.body,

        overflow: "hidden",
        position: "relative"
      }}
    >
      {/* Window chrome (draggable top bar) */}
      <WindowBar />

      {/* Body: sidebar + main side-by-side */}
      <div
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",

          // adjust height since we now have WindowBar
          height: `calc(100vh - ${spacing.nowPlayingBar}px - 36px)`,
        }}
      >
        {sidebar}
        {main}
      </div>

      {nowPlayingBar}
    </div>
  );
};