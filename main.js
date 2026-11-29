const {
  app,
  BrowserWindow,
  ipcMain
} = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
const pendingFilePaths = [];
let isSendingPendingFiles = false;
let rendererReady = false;

const sendPendingFiles = async (win) => {
  if (!win || win.isDestroyed() || !rendererReady || isSendingPendingFiles) {
    return;
  }

  isSendingPendingFiles = true;
  try {
    while (pendingFilePaths.length > 0 && !win.isDestroyed()) {
      const filePath = pendingFilePaths.shift();
      try {
        const fileContents = await fs.promises.readFile(filePath);
        if (win.isDestroyed() || !rendererReady) {
          pendingFilePaths.unshift(filePath);
          break;
        }
        win.webContents.send('open-file', { filePath, fileContents });
        console.log(`Sent file to renderer: ${filePath}`);
      } catch (error) {
        console.error(`Failed to read opened file: ${filePath}`, error);
      }
    }
  } finally {
    isSendingPendingFiles = false;
    const activeWindow = mainWindow;
    if (pendingFilePaths.length > 0 && activeWindow && !activeWindow.isDestroyed() && rendererReady) {
      void sendPendingFiles(activeWindow);
    }
  }
}

ipcMain.on('renderer-ready', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win !== mainWindow) {
    return;
  }

  rendererReady = true;
  console.log('Renderer ready for file messages');
  void sendPendingFiles(win);
});

const storedFilesDir = () => path.join(app.getPath('userData'), 'stored_files');
const imageExtensions = new Set(['.jpg', '.jpeg', '.png']);

ipcMain.handle('gallery:save-image', async (event, fileName, fileContents) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win !== mainWindow) {
    throw new Error('Gallery save requested by an unknown window');
  }

  if (typeof fileName !== 'string' || !(fileContents instanceof Uint8Array)) {
    throw new TypeError('Invalid gallery image data');
  }

  const safeName = path.basename(fileName);
  if (!imageExtensions.has(path.extname(safeName).toLowerCase())) {
    throw new TypeError('Only JPG, JPEG, and PNG images can be saved to the gallery');
  }

  const directory = storedFilesDir();
  await fs.promises.mkdir(directory, { recursive: true });
  await fs.promises.writeFile(path.join(directory, safeName), Buffer.from(fileContents));
  return safeName;
});

ipcMain.handle('gallery:list-images', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win !== mainWindow) {
    throw new Error('Gallery read requested by an unknown window');
  }

  const directory = storedFilesDir();
  await fs.promises.mkdir(directory, { recursive: true });
  const entries = await fs.promises.readdir(directory, { withFileTypes: true });
  const imageFiles = entries.filter((entry) =>
    entry.isFile() && imageExtensions.has(path.extname(entry.name).toLowerCase())
  );

  return Promise.all(imageFiles.map(async (entry) => ({
    fileName: entry.name,
    fileContents: new Uint8Array(await fs.promises.readFile(path.join(directory, entry.name)))
  })));
});

const getFilePath = (args) => args
  .map((arg) => arg.replace(/^["']|["']$/g, ''))
  .find((arg) => ['.jpg', '.jpeg', '.png'].includes(path.extname(arg).toLowerCase()));

const createWindow = () => {
  const win = new BrowserWindow({
    width: 960,
    height: 540,
    icon: path.join(__dirname, 'favicon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    }
  })

  mainWindow = win;
  rendererReady = false;
  win.webContents.on('did-start-loading', () => {
    if (mainWindow === win) {
      rendererReady = false;
    }
  });
  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = undefined;
      rendererReady = false;
    }
  });
  win.removeMenu()
  win.loadFile(path.join(__dirname, 'index.html'))

  // mainWindow.webContents.openDevTools();
  return win
}

const openFile = (filePath) => {
  if (!filePath) {
    return;
  }

  pendingFilePaths.push(filePath);
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
  }
  sendPendingFiles(mainWindow);
}


app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-gpu-sandbox');
app.commandLine.appendSwitch('no-sandbox');


if (!app.requestSingleInstanceLock()) {
  app.quit();
}

app.whenReady().then(() => {
  //Handles when you open a file with this program
  const filePath = getFilePath(process.argv);
  console.log(`Startup image argument: ${filePath || 'none found'}`);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
  createWindow();
  openFile(filePath);
})

app.on('second-instance', (event, argv) => {
  const filePath = getFilePath(argv);
  console.log(`Second-instance image argument: ${filePath || 'none found'}`);
  if (filePath) {
    openFile(filePath);
    // Open the file in the existing app
    // Example: open file in a tab
  }
});


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})