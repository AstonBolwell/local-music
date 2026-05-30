import { TrackData } from "./track.types";

export {}; // Ensure this file is treated as a module

declare global {
  interface Window {
    api: {
      getMusicFolder: () => Promise<string>;
      getTrackList: () => Promise<TrackData[]>;
      readAudioFile: (url: string) => Promise<any>;
      minimize: () => Promise<void>,
      maximize: () => Promise<void>,
      close: () => Promise<void>,
      isMaximized: () => Promise<boolean>,
      showInExplorer: (filePath: string) => Promise<void>,
      discoverChromecasts: () => Promise<Array<{ name: string; friendlyName: string; host: string }>>;
      connectAndStreamToChromecast: (host: string) => Promise<void>;
    };
  }
}

export type NavView = "library" | "albums" | "artists" | "genres";