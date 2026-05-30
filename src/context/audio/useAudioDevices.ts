import { useCallback, useEffect, useState } from "react";
import { useLocalAudioDevices } from "./useLocalAudioDevice";
import { useChromecastDevices } from "./useChromecastDevices";

export interface AudioOutputDevice {
  deviceId: string;
  label: string;
  type: 'local' | 'chromecast';
  host?: string; // Used exclusively by Chromecast
}

export interface AudioDeviceState {
  devices: AudioOutputDevice[];
  activeDeviceId: string; 
}

// Global interface for UI consumption
export interface AudioDeviceControls {
  devices: AudioOutputDevice[];
  activeDeviceId: string;
  selectDevice: (device: AudioOutputDevice) => Promise<void>;
  refreshDevices: () => Promise<void>;
}

export function useAudioDevices(
  setSinkId: (deviceId: string) => Promise<void>
): AudioDeviceControls {
  
  // 1. Initialize both independent device domains
  const { 
    localDevices, 
    activeLocalDeviceId, 
    selectLocalDevice, 
    refreshLocalDevices 
  } = useLocalAudioDevices(setSinkId);

  const { 
    chromecastDevices, 
    activeChromecastId, 
    selectChromecastDevice, 
    refreshChromecastDevices 
  } = useChromecastDevices();

  const [activeGlobalId, setActiveGlobalId] = useState("");

  // 2. Fetch network devices once when the hook mounts
  useEffect(() => {
    refreshChromecastDevices();
  }, [refreshChromecastDevices]);

  // 3. Keep track of which device is globally selected across both lists
  useEffect(() => {
    if (activeChromecastId) {
      setActiveGlobalId(activeChromecastId);
    } else {
      setActiveGlobalId(activeLocalDeviceId);
    }
  }, [activeLocalDeviceId, activeChromecastId]);

  // 4. Unified refresh action
  const refreshDevices = useCallback(async () => {
    await Promise.all([
      refreshLocalDevices(),
      refreshChromecastDevices()
    ]);
  }, [refreshLocalDevices, refreshChromecastDevices]);

  // 5. Unified select switchboard logic
  const selectDevice = useCallback(async (device: AudioOutputDevice) => {
    if (device.type === 'chromecast') {
      // Route routing to Chromecast handlers
      await selectChromecastDevice(device);
    } else {
      // Clear out the active chromecast state focus if turning back to local
      await selectLocalDevice(device.deviceId);
    }
  }, [selectLocalDevice, selectChromecastDevice]);

  return {
    // Merged list of items for your dropdown menu UI
    devices: [...localDevices, ...chromecastDevices],
    activeDeviceId: activeGlobalId,
    selectDevice,
    refreshDevices,
  };
}