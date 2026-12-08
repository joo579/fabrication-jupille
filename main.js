const { app, BrowserWindow, dialog, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1584,
    height: 993,
    minWidth: 900,
    minHeight: 560,
    backgroundColor: '#141414',
    title: 'Fabrication Jupille',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });

  // Les liens externes s'ouvrent dans le navigateur, pas dans le logiciel
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

// Une seule fenêtre à la fois
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

  app.whenReady().then(() => {
    createWindow();

    // Mises à jour automatiques depuis GitHub (uniquement dans la version installée)
    if (app.isPackaged) {
      autoUpdater.autoDownload = true;
      autoUpdater.on('update-downloaded', (info) => {
        dialog.showMessageBox(win, {
          type: 'info',
          buttons: ['Redémarrer maintenant', 'Plus tard'],
          defaultId: 0,
          title: 'Mise à jour disponible',
          message: `La version ${info.version} de Fabrication Jupille est prête.`,
          detail: 'Redémarre le logiciel pour l’installer (sinon elle s’installera à la prochaine fermeture).'
        }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(); });
      });
      autoUpdater.on('error', () => { /* pas de réseau : on ignore, le logiciel fonctionne normalement */ });
      autoUpdater.checkForUpdates().catch(() => {});
      setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 4 * 60 * 60 * 1000);
    }
  });

  app.on('window-all-closed', () => app.quit());
}
