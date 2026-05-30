import React from "react";
import { colors, radii } from "../../tokens";

interface SliderTooltipProps {
  value: number; // 0–1
  visible: boolean;
  children: React.ReactNode;

  offsetY?: number;
}

export const SliderTooltip: React.FC<SliderTooltipProps> = ({
  value,
  visible,
  children,
  offsetY = 8,
}) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: `calc(100% + ${offsetY}px)`,
        left: `${value * 100}%`,
        transform: "translateX(-50%)",

        background: `${colors.bgCard}66`,
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",

        /* subtle depth */
        border: `1px solid ${colors.border}66`,
        boxShadow: "0 8px 20px rgba(0,0,0,0.25)",

        /* shape */
        borderRadius: radii.sm,

        /* spacing */
        padding: "3px 7px",

        fontSize: 10,
        color: colors.textSecondary,

        pointerEvents: "none",
        whiteSpace: "nowrap",
        zIndex: 50,

        /* subtle polish */
        transformOrigin: "center",
        willChange: "transform",
      }}
    >
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};