const { app, BrowserWindow } = require('electron')
const path = require('node:path')

app.setName('Smart POS')

function openWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Smart POS',
    icon: path.join(__dirname, 'icon.png'),
  })
  window.loadFile(path.join(__dirname, 'app', 'index.html'))
}

app.whenReady().then(openWindow)
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) openWindow()
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
