"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(channel, (event, ...args2) => listener(event, ...args2));
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  },
  removeAllListeners(channel) {
    electron.ipcRenderer.removeAllListeners(channel);
  }
});
electron.contextBridge.exposeInMainWorld("api", {
  getMusicFolder: () => electron.ipcRenderer.invoke("get-music-folder"),
  getTrackList: () => electron.ipcRenderer.invoke("get-track-list"),
  readAudioFile: (path) => electron.ipcRenderer.invoke("read-audio-file", path),
  minimize: () => electron.ipcRenderer.invoke("window:minimize"),
  maximize: () => electron.ipcRenderer.invoke("window:maximize"),
  close: () => electron.ipcRenderer.invoke("window:close"),
  isMaximized: () => electron.ipcRenderer.invoke("window:isMaximized"),
  showInExplorer: (filePath) => electron.ipcRenderer.invoke("show-in-explorer", filePath),
  discoverChromecasts: () => electron.ipcRenderer.invoke("chromecast:discover"),
  connectAndStreamToChromecast: (host) => electron.ipcRenderer.invoke("chromecast:stream", host)
});
console.log("Preload script loaded, API exposed to Renderer process");
