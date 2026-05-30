import React, { useEffect, useRef, useState } from "react";
import { colors, radii } from "../../tokens";

interface TooltipProps {
  content?: string;
  children: React.ReactElement;
  offsetY?: number;
  delay?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  offsetY = 8,
  delay = 500,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    showTimer.current = setTimeout(() => {
      setMounted(true);
      // Defer visible so the element is in the DOM first, letting CSS transition fire
      requestAnimationFrame(() => setVisible(true));
    }, delay);
  };

  const handleMouseLeave = () => {
    if (showTimer.current) clearTimeout(showTimer.current);
    setVisible(false);
  };

  // Unmount after fade-out completes (matches transition duration)
  useEffect(() => {
    if (!visible && mounted) {
      const t = setTimeout(() => setMounted(false), 150);
      return () => clearTimeout(t);
    }
  }, [visible, mounted]);

  if (!content) return children;

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}

      {mounted && (
        <div
          style={{
            position: "absolute",
            bottom: `calc(100% + ${offsetY}px)`,
            left: "50%",
            transform: "translateX(-50%)",

            background: `${colors.bgCard}66`,
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",

            border: `1px solid ${colors.border}66`,
            boxShadow: "0 8px 20px rgba(0,0,0,0.25)",

            borderRadius: radii.sm,
            padding: "3px 7px",
            fontSize: 10,
            color: colors.textSecondary,

            pointerEvents: "none",
            whiteSpace: "nowrap",
            zIndex: 50,
            transformOrigin: "center",
            willChange: "opacity, transform",

            opacity: visible ? 1 : 0,
            transition: "opacity 150ms ease",
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
};