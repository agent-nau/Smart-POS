const { app, BrowserWindow, Menu, shell } = require('electron')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

app.setName('Smart POS')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
}

function startStaticServer(root) {
  const handler = (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost')
      let rel = decodeURIComponent(url.pathname)
      if (rel === '/' || rel === '') rel = '/index.html'
      const safe = path.normalize(rel).replace(/^([\\/])+/, '')
      let file = path.join(root, safe)
      if (!file.startsWith(root)) {
        res.statusCode = 403
        res.end('Forbidden')
        return
      }
      // SPA-friendly fallback: serve index.html for unknown non-asset paths.
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        const index = path.join(root, 'index.html')
        if (fs.existsSync(index)) file = index
      }
      fs.readFile(file, (err, data) => {
        if (err) {
          res.statusCode = 404
          res.end('Not found')
          return
        }
        res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream')
        res.setHeader('Cache-Control', 'no-cache')
        res.end(data)
      })
    } catch {
      res.statusCode = 500
      res.end('Server error')
    }
  }

  const listen = (port) => new Promise((resolve, reject) => {
    const server = http.createServer(handler)
    server.once('error', reject)
    server.listen(port, 'localhost', () => {
      const addr = server.address()
      resolve({ server, port: addr && typeof addr === 'object' ? addr.port : port })
    })
  })

  // Use a stable port so the origin is predictable (helps with Firebase authorized domains).
  // Fall back to an ephemeral port if the preferred one is taken.
  return listen(17631).catch(() => listen(0))
}

async function openWindow() {
  const root = path.join(__dirname, 'app')
  const { port } = await startStaticServer(root)

  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Smart POS',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // Allow Firebase/Google sign-in popup windows to open inside the desktop app.
  // Without this, window.open() is blocked by Electron and the Google sign-in
  // page never appears.
  window.webContents.setWindowOpenHandler(({ url }) => {
    const isGoogleAuth = url.startsWith('https://accounts.google.com/')
      || url.startsWith('https://accounts.youtube.com/')
      || url.includes('.firebaseapp.com/__/auth/')
      || url.includes('google.com/recaptcha/')
    const isFirebaseAuth = url.includes('.firebaseapp.com/') || url.includes('.googleapis.com/')
    if (isGoogleAuth || isFirebaseAuth) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 720,
          minWidth: 420,
          minHeight: 560,
          parent: window,
          autoHideMenuBar: true,
          title: 'Sign in with Google',
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
          },
        },
      }
    }
    // Open unknown external links in the system browser instead of swallowing them.
    if (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('mailto:')) {
      void shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  // Keep navigation inside the app; open external destinations in the system browser.
  window.webContents.on('will-navigate', (event, url) => {
    const appOrigin = `http://localhost:${port}`
    if (url.startsWith(appOrigin)) return
    // Allow Firebase auth handler navigations inside the app window when needed.
    if (url.includes('.firebaseapp.com/__/auth/')) return
    if (url.startsWith('https://') || url.startsWith('http://')) {
      event.preventDefault()
      void shell.openExternal(url)
    }
  })

  await window.loadURL(`http://localhost:${port}/`)
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  await openWindow()
})
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) void openWindow()
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
