const { app, BrowserWindow, Menu, dialog, ipcMain, shell, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 900,
        minHeight: 600,
        title: 'CamPlan Pro',
        backgroundColor: '#0f172a',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        },
        icon: path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
        show: false
    });

    mainWindow.loadFile('index.html');
    nativeTheme.themeSource = 'dark';

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.focus();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// --- Native App Menu ---
function buildMenu() {
    const isMac = process.platform === 'darwin';

    const template = [
        ...(isMac ? [{ label: app.name, submenu: [
            { role: 'about' },
            { type: 'separator' },
            { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' }
        ]}] : []),
        {
            label: 'File',
            submenu: [
                {
                    label: 'Open PDF…',
                    accelerator: 'CmdOrCtrl+O',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            title: 'Open Blueprint PDF',
                            filters: [{ name: 'PDF Documents', extensions: ['pdf'] }],
                            properties: ['openFile']
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            mainWindow.webContents.send('open-pdf-path', result.filePaths[0]);
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: 'Save Project…',
                    accelerator: 'CmdOrCtrl+S',
                    click: async () => {
                        mainWindow.webContents.send('menu-save-project');
                    }
                },
                {
                    label: 'Load Project…',
                    accelerator: 'CmdOrCtrl+L',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            title: 'Load CamPlan Project',
                            filters: [{ name: 'CamPlan Projects', extensions: ['json'] }],
                            properties: ['openFile']
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            const data = fs.readFileSync(result.filePaths[0], 'utf8');
                            mainWindow.webContents.send('load-project-data', data);
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: 'Export as PNG…',
                    accelerator: 'CmdOrCtrl+Shift+E',
                    click: () => mainWindow.webContents.send('menu-export-png')
                },
                {
                    label: 'Export as PDF…',
                    accelerator: 'CmdOrCtrl+Shift+P',
                    click: () => mainWindow.webContents.send('menu-export-pdf')
                },
                { type: 'separator' },
                isMac ? { role: 'close' } : { role: 'quit' }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { label: 'Undo', accelerator: 'CmdOrCtrl+Z', click: () => mainWindow.webContents.send('menu-undo') },
                { label: 'Redo', accelerator: 'CmdOrCtrl+Y', click: () => mainWindow.webContents.send('menu-redo') },
                { type: 'separator' },
                { label: 'Delete Selected', accelerator: 'Delete', click: () => mainWindow.webContents.send('menu-delete') },
                { label: 'Duplicate Selected', accelerator: 'CmdOrCtrl+D', click: () => mainWindow.webContents.send('menu-duplicate') },
                { label: 'Deselect', accelerator: 'Escape', click: () => mainWindow.webContents.send('menu-deselect') },
                { type: 'separator' },
                { label: 'Clear Page', click: () => mainWindow.webContents.send('menu-clear-page') }
            ]
        },
        {
            label: 'Tools',
            submenu: [
                { label: 'Pan Tool', accelerator: 'V', click: () => mainWindow.webContents.send('menu-tool', 'pan') },
                { label: 'Select Tool', accelerator: 'S', click: () => mainWindow.webContents.send('menu-tool', 'select') },
                { type: 'separator' },
                { label: 'Bullet Camera', accelerator: '1', click: () => mainWindow.webContents.send('menu-tool', 'camera-bullet') },
                { label: 'Dome Camera', accelerator: '2', click: () => mainWindow.webContents.send('menu-tool', 'camera-dome') },
                { label: 'PTZ Camera', accelerator: '3', click: () => mainWindow.webContents.send('menu-tool', 'camera-ptz') },
                { type: 'separator' },
                { label: 'Text Note', accelerator: 'T', click: () => mainWindow.webContents.send('menu-tool', 'text') }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'Keyboard Shortcuts',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'Keyboard Shortcuts',
                            message: 'CamPlan Pro — Keyboard Shortcuts',
                            detail: [
                                'Ctrl+O       Open PDF',
                                'Ctrl+S       Save Project',
                                'Ctrl+Z       Undo',
                                'Ctrl+Y       Redo',
                                'Ctrl+D       Duplicate selected',
                                'Delete       Remove selected',
                                'Escape       Deselect',
                                '',
                                'V            Pan tool',
                                'S            Select tool',
                                '1            Bullet Camera',
                                '2            Dome Camera',
                                '3            PTZ Camera',
                                'T            Text Note',
                            ].join('\n')
                        });
                    }
                },
                { type: 'separator' },
                { label: `Version ${app.getVersion()}`, enabled: false }
            ]
        }
    ];

    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// --- IPC Handlers ---
ipcMain.handle('save-file-dialog', async (event, { defaultName, filters }) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: defaultName,
        filters: filters
    });
    return result;
});

ipcMain.handle('write-file', async (event, { filePath, data, encoding }) => {
    try {
        if (encoding === 'base64') {
            fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
        } else {
            fs.writeFileSync(filePath, data, 'utf8');
        }
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
});

ipcMain.handle('read-pdf-file', async (event, filePath) => {
    try {
        const data = fs.readFileSync(filePath);
        const exactBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
        return { success: true, data: exactBuffer, byteLength: data.byteLength };
    } catch (err) {
        return { success: false, error: err.message };
    }
});

// --- App Lifecycle ---
app.whenReady().then(() => {
    buildMenu();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
