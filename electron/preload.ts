import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
  removeAllListeners(channel: string) {
    ipcRenderer.removeAllListeners(channel);
  },
})

contextBridge.exposeInMainWorld('api', {
  getMusicFolder: () => ipcRenderer.invoke('get-music-folder'),
  getTrackList:   () => ipcRenderer.invoke('get-track-list'),
  readAudioFile: (path: string) => ipcRenderer.invoke("read-audio-file", path),
  minimize: () => ipcRenderer.invoke("window:minimize"),
  maximize: () => ipcRenderer.invoke("window:maximize"),
  close: () => ipcRenderer.invoke("window:close"),
  isMaximized: () => ipcRenderer.invoke("window:isMaximized"),
  showInExplorer: (filePath: string) => ipcRenderer.invoke("show-in-explorer", filePath),
  discoverChromecasts: () => ipcRenderer.invoke('chromecast:discover'),
  connectAndStreamToChromecast: (host: string) => ipcRenderer.invoke('chromecast:stream', host),
})


console.log("Preload script loaded, API exposed to Renderer process")