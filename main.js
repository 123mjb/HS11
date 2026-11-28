const { app, BrowserWindow } = require('electron')
const path = require('path');

const createWindow = () => {
  const win = new BrowserWindow({
    width: 960,
    height: 540
  })

  win.removeMenu()
  win.loadFile(path.join(__dirname, '..', 'index.html'))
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
  const args = app.isPackaged ? process.argv.slice(1) : process.argv.slice(2);
  const filePath = args.find(arg => !arg.startsWith('--'));

  createWindow()
})


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})