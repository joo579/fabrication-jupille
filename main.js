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
    // Vérifie au démarrage, toutes les 5 minutes et quand la fenêtre reprend le focus.
    if (app.isPackaged) {
      autoUpdater.autoDownload = true;
      autoUpdater.autoInstallOnAppQuit = true;
      let dialogOpen = false;
      let readyVersion = null;
      let lastCheck = 0;

      const check = () => {
        if (readyVersion) return;               // déjà téléchargée, on attend le redémarrage
        lastCheck = Date.now();
        autoUpdater.checkForUpdates().catch(() => {});
      };

      const askRestart = () => {
        if (dialogOpen || !readyVersion || !win) return;
        dialogOpen = true;
        dialog.showMessageBox(win, {
          type: 'info',
          buttons: ['Redémarrer maintenant', 'Plus tard'],
          defaultId: 0,
          cancelId: 1,
          noLink: true,
          title: 'Mise à jour disponible',
          message: `La version ${readyVersion} de Fabrication Jupille est prête.`,
          detail: 'Clique sur « Redémarrer maintenant » : le logiciel se relance tout seul avec la nouvelle version.'
        }).then(r => {
          dialogOpen = false;
          if (win && !win.isDestroyed()) { win.focus(); win.webContents.focus(); } // rend la saisie au logiciel
          if (r.response === 0) {
            setImmediate(() => autoUpdater.quitAndInstall(true, true)); // installation silencieuse + relance automatique
          } else {
            setTimeout(askRestart, 30 * 60 * 1000); // on redemande dans 30 minutes
          }
        });
      };

      autoUpdater.on('update-downloaded', (info) => { readyVersion = info.version; askRestart(); });
      autoUpdater.on('error', () => { /* pas de réseau : on ignore, le logiciel fonctionne normalement */ });

      check();
      setInterval(check, 5 * 60 * 1000);
      win.on('focus', () => { win.webContents.focus(); if (Date.now() - lastCheck > 60 * 1000) check(); });
    }
  });

  app.on('window-all-closed', () => app.quit());
}
