import React, { useEffect, useState } from "react";
import {
    Copy,
  Minus,
  Square,
  X,
} from "lucide-react";
import { colors } from "../../tokens";

export const WindowBar: React.FC = () => {

    const [isMaximized, setIsMaximized] = useState(false);

    useEffect(() => {
      const sync = async () => {
        const state = await window.api?.isMaximized?.();
        setIsMaximized(!!state);
      };
    
      sync();
    
      // optional: poll or listen to resize events
      const interval = setInterval(sync, 500);
    
      return () => clearInterval(interval);
    }, []);

  return (
    <div
      style={{
        height: 25,
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",

        WebkitAppRegion: "drag", // 🧠 makes whole bar draggable
        userSelect: "none",

        position: "fixed",

        zIndex: 100,
      }}
    >
      {/* RIGHT SIDE CONTROLS */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          height: 25,

          WebkitAppRegion: "no-drag", // 🚨 buttons must NOT be draggable
        }}
      >
        {/* Minimize */}
        <button
        className="windowBarButton"
          onClick={() => window.api?.minimize()}
          style={buttonStyle}
        >
          <Minus size={12} absoluteStrokeWidth strokeWidth={1}/>
        </button>

        {/* Maximize / Restore */}
        <button
        className="windowBarButton"
          onClick={() => window.api?.maximize()}
          style={{...buttonStyle, transform: "rotate(90deg)"}}
        >
        {isMaximized ?
            <Copy size={10} absoluteStrokeWidth strokeWidth={1}/> :
            <Square size={10} absoluteStrokeWidth strokeWidth={1}/>
        }
        </button>

        {/* Close */}
        <button
        className="windowBarButton"
          onClick={() => window.api?.close()}
          style={buttonStyle}
        >
          <X size={14} absoluteStrokeWidth strokeWidth={1}/>
        </button>
      </div>
    </div>
  );
};

const buttonStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: colors.textPrimary,
  cursor: "pointer",

  width: 28,
  height: 28,
  borderRadius: 6,

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  opacity: 0.7,
  transition: "0.15s ease",
};