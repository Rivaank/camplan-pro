const { contextBridge, ipcRenderer } = require('electron');

// Expose a safe, controlled API to the renderer
contextBridge.exposeInMainWorld('electronAPI', {
    // File system
    saveFileDialog: (opts) => ipcRenderer.invoke('save-file-dialog', opts),
    writeFile: (opts) => ipcRenderer.invoke('write-file', opts),
    readPdfFile: (filePath) => ipcRenderer.invoke('read-pdf-file', filePath),

    // Menu-triggered events (main → renderer)
    onOpenPdfPath: (callback) => ipcRenderer.on('open-pdf-path', (_e, path) => callback(path)),
    onMenuSaveProject: (callback) => ipcRenderer.on('menu-save-project', callback),
    onLoadProjectData: (callback) => ipcRenderer.on('load-project-data', (_e, data) => callback(data)),
    onMenuExportPng: (callback) => ipcRenderer.on('menu-export-png', callback),
    onMenuExportPdf: (callback) => ipcRenderer.on('menu-export-pdf', callback),
    onMenuUndo: (callback) => ipcRenderer.on('menu-undo', callback),
    onMenuRedo: (callback) => ipcRenderer.on('menu-redo', callback),
    onMenuDelete: (callback) => ipcRenderer.on('menu-delete', callback),
    onMenuDuplicate: (callback) => ipcRenderer.on('menu-duplicate', callback),
    onMenuDeselect: (callback) => ipcRenderer.on('menu-deselect', callback),
    onMenuClearPage: (callback) => ipcRenderer.on('menu-clear-page', callback),
    onMenuTool: (callback) => ipcRenderer.on('menu-tool', (_e, tool) => callback(tool)),

    // Cleanup
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
