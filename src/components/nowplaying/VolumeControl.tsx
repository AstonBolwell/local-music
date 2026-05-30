// VolumeControl.tsx

import React, { useEffect } from "react";
import { colors } from "../../tokens";
import { Headphones, MonitorSpeaker, Speaker, Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import { Slider } from "../common/Slider";
import { SliderTooltip } from "../common/SliderTooltip";
import { useContextMenu, ContextMenuItem } from "../../context/ContextMenuContext";
import { useAudioEngineContext } from "../../context/audio";
import { Tooltip } from "../common/Tooltip";

interface VolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}

function volumeIcon(volume: number, isMuted: boolean): any {
  if (isMuted || volume === 0) return <VolumeX size={16} />;
  if (volume < 0.35) return <Volume size={16} />;
  if (volume < 0.7) return <Volume1 size={16} />;
  return <Volume2 size={16} />;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
}) => {
  const effectiveVolume = isMuted ? 0 : volume;

  const [deviceMenuItems, setDeviceMenuItems] = React.useState<ContextMenuItem[]>([]);

  const { open, close, isOpen } = useContextMenu();
  const { devices, activeDeviceId, selectDevice } = useAudioEngineContext().devices;

  function deviceIcon(label: string): React.ReactNode {
    const l = label.toLowerCase();
    if (l.includes("headphone") || l.includes("headset") || l.includes("earphone") || l.includes("earbud")) {
      return <Headphones size={13} />;
    }
    if (l.includes("speaker") || l.includes("monitor") || l.includes("output")) {
      return <Speaker size={13} />;
    }
    return <Volume2 size={13} />;
  }

  useEffect(() => {
    setDeviceMenuItems(devices.map((d) => ({
      type: "action" as const,
      id: d.deviceId,
      label: d.label,
      icon: deviceIcon(d.label),
      checked: d.deviceId === activeDeviceId,
      onSelect: () => selectDevice(d.deviceId),
    })));
  }, [devices, activeDeviceId]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        width: 150,
        paddingLeft: 70
      }}
    >
      <style>{`
        .ctx-menu-item:hover:not(:disabled) {
          background: ${colors.bgCard}99 !important;
        }
      `}</style>
      
      {/* Device button */}
      <Tooltip content={"Audio Device"}>
        <button
          onMouseDown={(e) => {
            e.stopPropagation();
            if (isOpen) {
              close();
            } else {
              const rect = e.currentTarget.getBoundingClientRect();
              open({
                anchor: "BOTTOM",
                x: rect.left + rect.width / 2,
                y: rect.top,
                anchorOffsetY: 4,
                items: deviceMenuItems
              });
            }
          }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: colors.textPrimary,
            padding: 0,
            lineHeight: 1,
            flexShrink: 0,
            opacity: 0.8,
            transition: "opacity 0.15s ease",
            position: "relative"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
        >
          <MonitorSpeaker size={16} style={{marginRight: 8}}/>
        </button>
      </Tooltip>

      <Tooltip content={isMuted ? "Unmute" : "Mute"}>
        <button
          onClick={onToggleMute}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: colors.textPrimary,
            padding: 0,
            lineHeight: 1,
            flexShrink: 0,
            opacity: 0.8,
            transition: "opacity 0.15s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
        >
          {volumeIcon(volume, isMuted)}
        </button>
      </Tooltip>

      <Slider
        value={effectiveVolume}
        onChange={onVolumeChange}
        width="100%"
        thumbSize={11}
        hitboxModifier={3}
        overlay={({ value, dragging }) => (
          <SliderTooltip value={value} visible={dragging}>
            {Math.round(value * 100)}%
          </SliderTooltip>
        )}
      />
    </div>
  );
};