import { app, BrowserWindow, ipcMain, globalShortcut, shell, IpcMainInvokeEvent } from 'electron';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';
import fs from "fs";
import util from 'node:util';
import dns from "node:dns"

import { getOrCreateMusicFolder } from './services/musicDirectory';
import { getTrackList } from './services/musicList';
import { TrackData } from '../types/track.types';

// ─── ESM & COMMONJS HYBRID BRIDGE ───────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────────────────────

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..');

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron');
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST;

let win: BrowserWindow | null = null;

interface DiscoveredChromecast {
  name: string;
  friendlyName: string;
  host: string;
}

function registerMediaKeys(windowInstance: BrowserWindow) {
  globalShortcut.register("MediaPlayPause", () => {
    windowInstance.webContents.send("media:play-pause");
  });
  globalShortcut.register("MediaNextTrack", () => {
    windowInstance.webContents.send("media:next");
  });
  globalShortcut.register("MediaPreviousTrack", () => {
    windowInstance.webContents.send("media:prev");
  });
}

function registerWindowControls(windowInstance: BrowserWindow) {
  ipcMain.handle("window:minimize", () => {
    windowInstance?.minimize();
  });
  
  ipcMain.handle("window:maximize", () => {
    if (!windowInstance) return;
  
    if (windowInstance.isMaximized()) {
      windowInstance.unmaximize();
    } else {
      windowInstance.maximize();
    }
  });
  
  ipcMain.handle("window:close", () => {
    windowInstance?.close();
  });

  ipcMain.handle("window:isMaximized", () => {
    return windowInstance?.isMaximized() ?? false;
  });
}

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'icon_128.png'),

    width: 1200,
    height: 800,

    frame: false,
    titleBarStyle: "hidden",
    transparent: false,

    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      experimentalFeatures: true,
      nodeIntegration: false,
      contextIsolation: true
    },
  });

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date()).toLocaleString());
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }

  registerMediaKeys(win);
  registerWindowControls(win);

  win.webContents.session.setPermissionRequestHandler((_, __, callback) => {
    callback(true);
  });
}

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    win = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

let musicFolder: string | null = null;
let trackList: TrackData[] | null = null;

app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-features", "AudioOutputDevices");
app.commandLine.appendSwitch("enable-blink-features", "AudioOutputDevices");
app.commandLine.appendSwitch('enable-experimental-web-platform-features');

app.whenReady().then(async () => {
  // Get music folder
  musicFolder = await getOrCreateMusicFolder();
  console.log("music root ready:", musicFolder);

  trackList = await getTrackList(musicFolder);
  console.log("track list ready:", trackList.length, "tracks");
  
  await createWindow();
});

ipcMain.handle('get-music-folder', () => musicFolder);
ipcMain.handle('get-track-list', () => trackList);
ipcMain.handle("read-audio-file", async (_, filePath: string) => {
  const buffer = await fs.promises.readFile(filePath);
  return buffer;
});
ipcMain.handle("show-in-explorer", (_, filePath: string) => {
  shell.showItemInFolder(filePath);
});

const requireCjs = createRequire(import.meta.url);
const chromecastsInstance = requireCjs('chromecasts')();
const globalChromecastCache: DiscoveredChromecast[] = [];

chromecastsInstance.on('update', (device: any) => {
  console.log(util.inspect(device, { 
    showHidden: false, 
    depth: 2,         // Tells it how deep to unfold sub-objects
    colors: true,     // Adds rich terminal colors for types, strings, and functions
    compact: false    // Pretty-prints with clean line breaks and indentation
  }));

  device.chromecastStatus((a:any) => console.log(a))
});

// ─── 1. DISCOVER CHROMECASTS (Instant Cache Return) ─────────────────────────
ipcMain.handle('chromecast:discover', async (_: IpcMainInvokeEvent): Promise<DiscoveredChromecast[]> => {
  // Explicitly tell the network to query again to wake up sleeping speakers
  try {
    chromecastsInstance.update();
  } catch (err) {
    console.error("Failed to force discovery update:", err);
  }
  
  // Return the accumulated network cache immediately (No artificial 3-second wait blocks!)
  return globalChromecastCache;
});

// ─── 2. CONNECT AND STREAM AUDIO TO SELECTED SPEAKER ──────────────────────────
ipcMain.handle('chromecast:stream', async (_: IpcMainInvokeEvent, host: string): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    // Look up the device inside the live library instance by its host IP
    const device = chromecastsInstance.players.find((p: any) => p.host === host);

    if (!device) {
      return reject(new Error(`Device with host ${host} is not present in the player cache.`));
    }

    const audioUrl = 'http://commondatastorage.googleapis.com/codeskulptor-assets/Collision8-Bit.mp3'; 

    // 'chromecasts' uses a clean .play(url, [options], callback) schema
    device.play(audioUrl, (err: Error | null) => {
      if (err) {
        console.error('Playback initialization failed:', err);
        reject(err);
      } else {
        console.log(`Streaming successfully to speaker: ${device.name}`);
        resolve();
      }
    });
  });
});