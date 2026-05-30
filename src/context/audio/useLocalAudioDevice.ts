import { useCallback, useEffect, useRef, useState } from "react";
import { AudioOutputDevice, AudioDeviceState } from "./useAudioDevices";

export function useLocalAudioDevices(
  setSinkId: (deviceId: string) => Promise<void>
) {
  const [state, setState] = useState<AudioDeviceState>({
    devices: [],
    activeDeviceId: "",
  });

  const activeDeviceIdRef = useRef("");
  const isExplicitSelectionRef = useRef(false);

  // Your original function, completely untouched, just tagged with type: 'local'
  const fetchLocalDevices = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      // permission denied or not needed
    }
  
    const all = await navigator.mediaDevices.enumerateDevices();
    const defaultDeviceEntry = all.find((d) => d.kind === "audiooutput" && d.deviceId === "default");
    let realDefaultId = "";

    if (defaultDeviceEntry) {
      const realMatch = all.find((d) => 
        d.kind === "audiooutput" && 
        d.deviceId !== "default" && 
        (
          (d.groupId && d.groupId === defaultDeviceEntry.groupId) || 
          (d.label && defaultDeviceEntry.label.includes(d.label))
        )
      );
      
      if (realMatch) {
        realDefaultId = realMatch.deviceId;
      } else {
        const firstReal = all.find((d) => d.kind === "audiooutput" && d.deviceId !== "default");
        if (firstReal) realDefaultId = firstReal.deviceId;
      }
    }

    const outputs: AudioOutputDevice[] = all
      .filter((d) => d.kind === "audiooutput" && d.deviceId !== "default")
      .map((d) => {
        const rawLabel = d.label || `Output ${d.deviceId.slice(0, 6)}`;
        const cleanedLabel = rawLabel.replace(/\s*\([^)]+:[^)]+\)\s*$/, "");
        const isDefault = d.deviceId === realDefaultId;
        
        return {
          deviceId: d.deviceId,
          label: isDefault ? `[Default] ${cleanedLabel}` : cleanedLabel,
          type: 'local' // Explicitly typed
        };
      });

    outputs.sort((a, b) => {
      if (a.deviceId === realDefaultId) return -1;
      if (b.deviceId === realDefaultId) return 1;
      return 0;
    });
  
    setState((prev) => {
      let nextActiveId = prev.activeDeviceId;
      if (!isExplicitSelectionRef.current || !prev.activeDeviceId) {
        nextActiveId = realDefaultId || (outputs[0]?.deviceId || "");
      }
      activeDeviceIdRef.current = nextActiveId;
      
      return {
        devices: outputs,
        activeDeviceId: nextActiveId,
      };
    });
  }, []);

  useEffect(() => {
    fetchLocalDevices();
    navigator.mediaDevices.addEventListener("devicechange", fetchLocalDevices);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", fetchLocalDevices);
    };
  }, [fetchLocalDevices]);

  const selectLocalDevice = useCallback(async (deviceId: string) => {
    try {
      await setSinkId(deviceId);
      isExplicitSelectionRef.current = true;
      activeDeviceIdRef.current = deviceId;
      setState((prev) => ({ ...prev, activeDeviceId: deviceId }));
    } catch (err) {
      console.error("selectLocalDevice failed:", err);
      throw err;
    }
  }, [setSinkId]);

  return {
    localDevices: state.devices,
    activeLocalDeviceId: state.activeDeviceId,
    selectLocalDevice,
    refreshLocalDevices: fetchLocalDevices,
  };
}