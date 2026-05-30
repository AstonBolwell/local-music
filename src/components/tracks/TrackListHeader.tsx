import React from "react";
import { colors } from "../../tokens";
import { Clock, Hash } from "lucide-react";

export const TrackListHeader: React.FC = () => {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
        padding: "8px 10px",
        borderBottom: `1px solid ${colors.borderSub}`,
        color: colors.textMuted,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        background: colors.bg,
        zIndex: 10,
      }}
    >
      <div style={{ width: 36, paddingLeft: 0, flexShrink: 0, display: "flex", justifyContent: "center" }}><Hash size={11}/></div>
      <div style={{ width: 48}}></div>
      <div style={{ flex: 1}}>Title</div>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}><Clock size={11}/></div>
    </div>
  );
};