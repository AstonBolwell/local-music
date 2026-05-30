import { useCallback, useState } from "react";
import { AudioOutputDevice, AudioDeviceState } from "./useAudioDevices";

export function useChromecastDevices() {
  const [state, setState] = useState<AudioDeviceState>({
    devices: [],
    activeDeviceId: "",
  });

  // Replace the mock data inside useChromecastDevices.ts with this:

const fetchChromecastDevices = useCallback(async () => {
    try {
      // Call the newly implemented Electron IPC channel
      const networkDevices = await window.api.discoverChromecasts();
      
      const formattedChromecasts: AudioOutputDevice[] = networkDevices.map((cast) => ({
        deviceId: cast.name,
        label: `[WiFi] ${cast.friendlyName}`,
        type: 'chromecast',
        host: cast.host
      }));
  
      setState((prev) => ({
        ...prev,
        devices: formattedChromecasts
      }));
    } catch (error) {
      console.error("Failed to discover Chromecast devices:", error);
    }
  }, []);
  
  const selectChromecastDevice = useCallback(async (device: AudioOutputDevice) => {
    try {
      if (!device.host) throw new Error("Chromecast host IP missing.");
      
      // Pass the IP address to Node to handle connection and streaming
      await window.api.connectAndStreamToChromecast(device.host);
      
      setState((prev) => ({ ...prev, activeDeviceId: device.deviceId }));
    } catch (err) {
      console.error("selectChromecastDevice failed:", err);
      throw err;
    }
  }, []);

  return {
    chromecastDevices: state.devices,
    activeChromecastId: state.activeDeviceId,
    selectChromecastDevice,
    refreshChromecastDevices: fetchChromecastDevices,
  };
}