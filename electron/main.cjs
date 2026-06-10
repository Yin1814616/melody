const { app, BrowserWindow, screen, protocol } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// MIME types for serving static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.wasm': 'application/wasm',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = Math.min(1280, Math.floor(screenWidth * 0.85));
  const windowHeight = Math.min(800, Math.floor(screenHeight * 0.85));

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    minWidth: 800,
    minHeight: 600,
    resizable: true,
    fullscreenable: true,
    title: 'Melody',
    backgroundColor: '#3a3f4a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  // Only open DevTools in development (not in packaged app)
  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools({ mode: 'bottom' });
  }

  // Use custom protocol 'melody://' to serve files properly
  mainWindow.loadURL('melody://app/index.html');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Register custom protocol before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'melody',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      bypassCSP: true,
      stream: true,
    },
  },
]);

app.whenReady().then(() => {
  const distPath = path.join(__dirname, '../dist');

  // Use modern protocol.handle API
  protocol.handle('melody', (request) => {
    const url = new URL(request.url);
    // Remove leading slash: melody://app/index.html -> index.html
    let filePath = url.pathname.replace(/^\/+/, '');

    // Decode URI components (handles Chinese, Japanese, spaces, special chars)
    try {
      filePath = decodeURIComponent(filePath);
    } catch (_) {
      // Already decoded or contains invalid sequences
    }

    if (!filePath || filePath.endsWith('/')) {
      filePath = filePath + 'index.html';
    }

    const fullPath = path.join(distPath, filePath);

    // Security: prevent directory traversal
    if (!fullPath.startsWith(distPath)) {
      return new Response('Forbidden', { status: 403 });
    }

    try {
      const data = fs.readFileSync(fullPath);
      const mimeType = getMimeType(fullPath);
      return new Response(data, {
        status: 200,
        headers: {
          'content-type': mimeType,
          'access-control-allow-origin': '*',
        },
      });
    } catch (err) {
      // Try the URL-decoded path if the first attempt failed
      if (err.code === 'ENOENT' || err.code === 'EISDIR') {
        // SPA fallback: serve index.html for unknown routes
        try {
          const indexData = fs.readFileSync(path.join(distPath, 'index.html'));
          return new Response(indexData, {
            status: 200,
            headers: { 'content-type': 'text/html' },
          });
        } catch (e) {
          return new Response('Not Found', { status: 404 });
        }
      }
      return new Response('Internal Error', { status: 500 });
    }
  });

  createWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
