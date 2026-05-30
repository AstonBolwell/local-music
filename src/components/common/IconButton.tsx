import React from "react";
import { colors, radii } from "../../tokens";

interface IconButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  title?: string;
  active?: boolean;
  size?: number;
  variant?: "ghost" | "accent" | "subtle";
  disabled?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  onClick,
  children,
  title,
  active = false,
  size = 32,
  variant = "ghost",
  disabled = false,
}) => {
  const [hovered, setHovered] = React.useState(false);

  const variantStyles: Record<string, React.CSSProperties> = {
    ghost: {
      background: hovered ? colors.bgActive : "transparent",
      color: active ? colors.accent : hovered ? colors.textPrimary : colors.textSecondary,
    },
    accent: {
      background: active
        ? colors.accent
        : hovered
        ? colors.accentDim
        : colors.accentGlow,
      color: active ? colors.grey900 : colors.accentBright,
    },
    subtle: {
      background: hovered ? colors.bgHover : "transparent",
      color: active ? colors.accent : colors.textSecondary,
    },
  };

  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii.full,
        border: "none",
        cursor: disabled ? "default" : "pointer",
        transition: "all 0.15s ease",
        flexShrink: 0,
        opacity: disabled ? 0.3 : 1,
        ...variantStyles[variant],
      }}
    >
      {children}
    </button>
  );
};