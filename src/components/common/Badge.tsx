import React from "react";
import { colors, radii } from "../../tokens";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "muted" | "outline";
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = "muted" }) => {
  const styles: Record<string, React.CSSProperties> = {
    accent: {
      background: colors.accentGlow,
      color: colors.accentBright,
      border: `1px solid ${colors.accentDim}`,
    },
    muted: {
      background: colors.bgActive,
      color: colors.textSecondary,
      border: `1px solid ${colors.border}`,
    },
    outline: {
      background: "transparent",
      color: colors.textSecondary,
      border: `1px solid ${colors.border}`,
    },
  };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: radii.full,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        ...styles[variant],
      }}
    >
      {children}
    </span>
  );
};