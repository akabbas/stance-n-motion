const { app, BrowserWindow } = require('electron')
const path = require('path')

/** Set ELECTRON_DEV=1 only for `npm run electron:dev` (Vite). Otherwise load /dist. */
const useDevServer = process.env.ELECTRON_DEV === '1'

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Stance N Motion',
    backgroundColor: '#0a0a0a',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    show: false,
  })

  win.once('ready-to-show', () => win.show())

  if (useDevServer) {
    void win.loadURL('http://127.0.0.1:5173')
  } else {
    const indexHtml = path.join(__dirname, '..', 'dist', 'index.html')
    void win.loadFile(indexHtml)
  }
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const w = BrowserWindow.getAllWindows()[0]
    if (w) {
      if (w.isMinimized()) w.restore()
      w.focus()
    }
  })

  app.whenReady().then(() => {
    createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
