// Preload script - runs before the renderer process
// Keep it minimal; expose only what the app needs

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  isElectron: true,
  platform: process.platform,
});
