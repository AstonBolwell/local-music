import React from "react";
import { colors } from "../../tokens";
import { SidebarNavItem } from "./SidebarNavItem";
import {
  Music2,
  LucideIcon,
  ChevronRight,
  ChevronLeft,
  DiscAlbum,
  Star,
} from "lucide-react";

export type NavView =
  | "library"
  | "albums"
  | "artists"
  | "genres";

interface SidebarNavProps {
  collapsed?: boolean;
  activeView: NavView;
  onViewChange: (view: NavView) => void;
  onClick: () => void;
}

const NAV_ITEMS: { id: NavView; Icon: LucideIcon; label: string }[] = [
  { id: "library", Icon: Music2,    label: "Library" },
  { id: "albums",  Icon: DiscAlbum, label: "Albums" },
  { id: "artists",  Icon: Star, label: "Artists" },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  collapsed = false,
  activeView,
  onViewChange,
  onClick
}) => {
  return (
    <nav
      style={{
        padding: 0,
        width: "100%",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          height: 32,
          width: "100%",

          display: "flex",
          alignItems: "center",

          // KEY: no space-between (this was breaking layout)
          justifyContent: "center",

          position: "relative",

          overflow: "hidden",
          boxSizing: "border-box",

          cursor: "pointer"

        }}

        onClick={onClick}
      >
        {/* Label (centered, fades out) */}
        <div
          style={{
            position: "absolute",
            left: 20,

            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: colors.textMuted,

            whiteSpace: "nowrap",

            opacity: collapsed ? 0 : 1,
            transition:
              "opacity 0.18s ease, left 0.22s ease, transform 0.22s ease",
            pointerEvents: "none",
          }}
        >
          Browse
        </div>

        {/* ICON (always centered, never overflowed) */}
        <div
          style={{
            width: 24,
            height: 24,

            display: "flex",
            alignItems: "center",
            justifyContent: "center",

            position: "absolute",
            right: collapsed ? "50%" : 12,
            transform: collapsed
              ? "translate(50%, 0)"
              : "translate(0, 0)",

            color: colors.textMuted,

            transition:
              "right 0.22s ease, transform 0.22s ease, opacity 0.18s ease",
          }}
        >
          {collapsed ? (
            <ChevronRight size={16} strokeWidth={1.5} />
          ) : (
            <ChevronLeft size={16} strokeWidth={1.5} />
          )}
        </div>
      </div>

      {/* NAV ITEMS */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "100%",
        }}
      >
        {NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.id}
            collapsed={collapsed}
            Icon={item.Icon}
            label={item.label}
            active={activeView === item.id}
            onClick={() => onViewChange(item.id)}
          />
        ))}
      </div>
    </nav>
  );
};