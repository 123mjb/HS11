const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    openFile: (callback) => {
        const listener = (_event, file) => callback(file);
        ipcRenderer.on('open-file', listener);
        ipcRenderer.send('renderer-ready');
        return () => ipcRenderer.removeListener('open-file', listener);
    },
    saveGalleryImage: (fileName, fileContents) =>
        ipcRenderer.invoke('gallery:save-image', fileName, fileContents),
    getGalleryImages: () => ipcRenderer.invoke('gallery:list-images')
});

contextBridge.exposeInMainWorld('IN_DESKTOP_ENV', true);
