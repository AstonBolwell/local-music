import React from "react";
import { colors, fonts } from "../../tokens";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  subtitle?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  Icon,
  title,
  subtitle,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        height: "70%",
        padding: 40,
        textAlign: "center",
      }}
    >
      <div
        style={{
          opacity: 0.15,
          fontFamily: fonts.display,
          lineHeight: 1,
        }}
      >
        <Icon size={48}/>
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 600,
          color: colors.textPrimary,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: 13, color: colors.textMuted }}>{subtitle}</div>
      )}
    </div>
  );
};