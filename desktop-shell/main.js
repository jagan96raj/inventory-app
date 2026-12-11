const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const path = require("path");
const savedLogin = require("./remember-login");

/** Production online app (HTTPS). */
const APP_URL = process.env.INVENTORY_APP_URL || "https://app.rajagro.org";
const HEALTH_URL = `${APP_URL.replace(/\/$/, "")}/health/ready`;

let mainWindow = null;

function offlinePage() {
  return path.join(__dirname, "offline.html");
}

async function serverReachable(timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(HEALTH_URL, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function showAppOrOffline() {
  if (!mainWindow) return;
  const online = await serverReachable();
  if (online) {
    await mainWindow.loadURL(APP_URL);
  } else {
    await mainWindow.loadFile(offlinePage());
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  showAppOrOffline();

  mainWindow.webContents.on("did-fail-load", (_event, errorCode, _desc, validatedURL) => {
    // Ignore aborted loads; show offline when the remote app fails.
    if (errorCode === -3) return;
    if (validatedURL && validatedURL.startsWith(APP_URL)) {
      mainWindow.loadFile(offlinePage());
    }
  });
}

function senderOrigin(event) {
  try {
    return new URL(event.sender.getURL()).origin;
  } catch {
    return "";
  }
}

function appOrigin() {
  try {
    return new URL(APP_URL).origin;
  } catch {
    return "";
  }
}

function fromApp(event) {
  return senderOrigin(event) !== "" && senderOrigin(event) === appOrigin();
}

ipcMain.handle("retry-online", async () => {
  const online = await serverReachable();
  if (online && mainWindow) {
    await mainWindow.loadURL(APP_URL);
    return true;
  }
  return false;
});

ipcMain.handle("saved-login:get", (event) => {
  if (!fromApp(event)) return null;
  try {
    const pathName = new URL(event.sender.getURL()).pathname;
    if (pathName !== "/login" && !pathName.endsWith("/login")) return null;
  } catch {
    return null;
  }
  return savedLogin.readSaved();
});

ipcMain.handle("saved-login:forget", (event) => {
  if (!fromApp(event)) return false;
  savedLogin.forgetSaved();
  return true;
});

ipcMain.handle("saved-login:offer", async (event, payload) => {
  if (!fromApp(event)) return { saved: false };
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  const password = typeof payload?.password === "string" ? payload.password : "";
  if (!email || !password) return { saved: false };

  const existing = savedLogin.readSaved();
  if (existing && existing.email === email && existing.password === password) {
    return { saved: true, already: true };
  }
  if (savedLogin.hasDeclined(email, password)) return { saved: false, skipped: true };
  if (!savedLogin.encryptionReady()) return { saved: false };

  const { response } = await dialog.showMessageBox(mainWindow ?? undefined, {
    type: "question",
    buttons: ["Save login", "Not now"],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
    title: "Remember this login?",
    message: "Save this email and password for the next time you open the app?",
    detail: "It stays on this computer, encrypted with Windows. A browser will not see it.",
  });
  if (response !== 0) {
    savedLogin.rememberDeclined(email, password);
    return { saved: false };
  }
  savedLogin.writeSaved(email, password);
  savedLogin.clearDeclined(email, password);
  return { saved: true };
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
