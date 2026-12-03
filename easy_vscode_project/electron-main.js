const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createGameWindow() {
  // Remove default top menu bar for clean full-game experience
  Menu.setApplicationMenu(null);

  // Default 1280 x 1024 (5:4 Square PC Screen) — scales smoothly to any resolution
  const win = new BrowserWindow({
    width: 1280,
    height: 1024,
    minWidth: 640,
    minHeight: 480,
    title: 'Jewels of Mehran',
    backgroundColor: '#06181c',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Load 100% offline local HTML5/JavaScript game
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
}

app.whenReady().then(() => {
  createGameWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createGameWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
