import React from "react";
import { colors, radii } from "../../tokens";
import { LucideIcon } from "lucide-react";
import { Tooltip } from "../common/Tooltip";

interface SidebarNavItemProps {
  Icon: LucideIcon;
  label: string;
  collapsed?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  Icon,
  label,
  collapsed,
  active = false,
  onClick,
}) => {
  const [hovered, setHovered] = React.useState(false);

  const ITEM_SIZE = 36;
  const SIDE_PADDING = (60 - ITEM_SIZE) / 2; // 12px

  return (
    <Tooltip content={collapsed ? label : undefined} offsetY={-8}> 
      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: `calc(100% - calc(2 * ${SIDE_PADDING}px))`,
          height: ITEM_SIZE,

          display: "flex",
          alignItems: "center",

          marginLeft: SIDE_PADDING,
          marginRight: SIDE_PADDING,

          padding: 0,

          borderRadius: radii.md,
          border: "none",
          cursor: "pointer",

          background: active
            ? colors.accentGlow
            : hovered
            ? colors.bgHover
            : "transparent",

          color: active
            ? colors.accentBright
            : hovered
            ? colors.textPrimary
            : colors.textSecondary,

          transition: "background 0.15s ease, color 0.15s ease",

          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* ICON (always centered visually when collapsed) */}
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: ITEM_SIZE,
            minWidth: ITEM_SIZE,

            transform: collapsed ? "translateX(0px)" : "translateX(0px)",
            transition: "transform 0.2s ease",
          }}
        >
          <Icon size={18} />
        </span>

        {/* LABEL (never unmount — animate instead) */}
        <span
          style={{
            marginLeft: collapsed ? 0 : 10,

            opacity: collapsed ? 0 : 1,
            transform: collapsed ? "translateX(-6px)" : "translateX(0px)",

            transition:
              "opacity 0.15s ease, transform 0.2s ease, margin 0.2s ease",

            whiteSpace: "nowrap",
            fontSize: 14,
            fontWeight: active ? 700 : 500,

            pointerEvents: collapsed ? "none" : "auto",
          }}
        >
          {label}
        </span>

        {/* ACTIVE DOT (kept mounted, smoothly fades) */}
        <div
          style={{
            marginLeft: "auto",
            marginRight: 18,

            width: 5,
            height: 5,
            borderRadius: "50%",

            background: colors.accent,
            boxShadow: `0 0 6px ${colors.accent}`,

            opacity: active && !collapsed ? 1 : 0,

            transform: active
              ? "scale(1)"
              : "scale(0.6)",

            transition: "opacity 0.15s ease, transform 0.15s ease",
          }}
        />
      </button>
    </Tooltip>
  );
};