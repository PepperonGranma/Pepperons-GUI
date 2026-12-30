const { contextBridge, ipcRenderer } = require('electron')

// The tray menu's whole reach: read whether a mirror can be stopped, and pick an entry.
contextBridge.exposeInMainWorld('trayMenu', {
  getState: () => ipcRenderer.invoke('tray-menu:state'),
  choose: (action) => ipcRenderer.invoke('tray-menu:choose', action),
  onState: (callback) => { ipcRenderer.on('tray-menu:state-changed', (_event, state) => callback(state)) },
})
