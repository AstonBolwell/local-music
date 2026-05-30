import React, { useCallback, useEffect, useRef } from "react";
import { colors, radii } from "../../tokens";

interface SliderProps {
  value: number; // 0-1

  onChange?: (value: number) => void;
  onCommit?: (value: number) => void;

  disabled?: boolean;

  width?: number | string;

  activeHeight?: number;
  idleHeight?: number;

  thumbSize?: number;

  showThumb?: boolean;

  hitboxModifier?: number;

  debug?: boolean;

  fill?: (args: {
    value: number;
    hovered: boolean;
    dragging: boolean;
  }) => React.ReactNode;

  overlay?: (args: {
    value: number;
    active: boolean;
    dragging: boolean;
    hovered: boolean;
  }) => React.ReactNode;

  onHoverChange?: (hovered: boolean) => void;
  onHoverValueChange?: (value: number) => void;
}

export const Slider: React.FC<SliderProps> = ({
  value,

  onChange,
  onCommit,

  disabled = false,

  width = "100%",

  activeHeight = 5,
  idleHeight = 3,

  thumbSize = 12,

  showThumb = true,

  hitboxModifier = 1,

  debug = false,

  fill,

  overlay,

  onHoverChange,
  onHoverValueChange,
}) => {
  const [hovered, setHovered] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [dragValue, setDragValue] = React.useState<number | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);

  const active = hovered || dragging;
  const displayValue = dragValue ?? value;

  const getValueFromX = useCallback((clientX: number): number => {
    if (!trackRef.current) return 0;

    const rect = trackRef.current.getBoundingClientRect();

    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }, []);

  const beginDrag = useCallback(
    (clientX: number) => {
      const next = getValueFromX(clientX);

      setDragging(true);
      setDragValue(next);

      onChange?.(next);
    },
    [onChange, getValueFromX]
  );

  const updateDrag = useCallback(
    (clientX: number) => {
      const next = getValueFromX(clientX);

      setDragValue(next);

      onChange?.(next);
    },
    [onChange, getValueFromX]
  );

  const endDrag = useCallback(
    (clientX: number) => {
      const next = getValueFromX(clientX);

      setDragValue(null);
      setDragging(false);

      onCommit?.(next);
    },
    [onCommit, getValueFromX]
  );

  useEffect(() => {
    if (!dragging) return;

    const move = (e: MouseEvent) => updateDrag(e.clientX);
    const up = (e: MouseEvent) => endDrag(e.clientX);

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [dragging, updateDrag, endDrag]);

  const hitboxHeight =
    Math.max(activeHeight, idleHeight) * hitboxModifier;

  /**
   * DEFAULT FILL (restored exactly as requested)
   */
  const defaultFill = ({
    value,
    hovered,
    dragging,
  }: {
    value: number;
    hovered: boolean;
    dragging: boolean;
  }) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: `${value * 100}%`,
        borderRadius: radii.full,
        background: hovered ? colors.accentBright : colors.accent,
        transition: dragging
          ? "none"
          : "width 0.1s ease, background 0.15s ease",
      }}
    />
  );

  return (
    <div
      style={{
        position: "relative",
        width,
        height: hitboxHeight,
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* =========================
          HITBOX (TRACK ONLY)
         ========================= */}
      <div
        ref={trackRef}
        onMouseEnter={() => {
          setHovered(true);
          onHoverChange?.(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
          onHoverChange?.(false);
        }}
        onMouseMove={(e) => {
          if (!trackRef.current) return;

          const rect = trackRef.current.getBoundingClientRect();

          const hoverValue = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width)
          );

          onHoverValueChange?.(hoverValue);
        }}
        onMouseDown={(e) => {
          if (disabled) return;
          beginDrag(e.clientX);
        }}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",

          height: hitboxHeight,

          cursor: disabled ? "default" : "pointer",
          userSelect: "none",

          background: debug ? "rgba(255,0,0,0.08)" : "transparent",
          outline: debug ? "1px solid red" : "none",
        }}
      />

      {/* =========================
          VISUAL TRACK
         ========================= */}
      <div
        style={{
          width: "100%",
          height: active ? activeHeight : idleHeight,
          borderRadius: radii.full,
          background: colors.bgActive,
          position: "relative",
          transition: "height 0.12s ease",
          pointerEvents: "none",
        }}
      >
        {/* Fill */}
        {(fill ?? defaultFill)({
          value: displayValue,
          hovered,
          dragging,
        })}

        {/* Thumb (unchanged behavior) */}
        {showThumb && active && !disabled && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: `${displayValue * 100}%`,
              transform: "translate(-50%, -50%)",
              width: thumbSize,
              height: thumbSize,
              borderRadius: "50%",
              background: colors.accentBright,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Overlay */}
        {overlay?.({
          value: displayValue,
          active,
          dragging,
          hovered,
        })}
      </div>
    </div>
  );
};