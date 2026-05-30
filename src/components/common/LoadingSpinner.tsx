import React from "react";
import { colors } from "../../tokens";

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 40,
  message = "Loading your library...",
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        height: "100%",
        color: colors.textSecondary,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          border: `3px solid ${colors.bgActive}`,
          borderTopColor: colors.accent,
          borderRadius: "50%",
          animation: "ember-spin 0.8s linear infinite",
        }}
      />
      <style>{`@keyframes ember-spin { to { transform: rotate(360deg); } }`}</style>
      {message && (
        <span style={{ fontSize: 13, letterSpacing: "0.05em" }}>{message}</span>
      )}
    </div>
  );
};