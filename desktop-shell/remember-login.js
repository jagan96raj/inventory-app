const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { app, safeStorage } = require("electron");

const LOGIN_FILE = "saved-login.bin";
const PREFS_FILE = "saved-login-prefs.json";

function userFile(name) {
  return path.join(app.getPath("userData"), name);
}

function fingerprint(email, password) {
  return crypto.createHash("sha256").update(`${email}\n${password}`, "utf8").digest("hex");
}

function readPrefs() {
  try {
    const raw = fs.readFileSync(userFile(PREFS_FILE), "utf8");
    const parsed = JSON.parse(raw);
    const declined = Array.isArray(parsed.declined) ? parsed.declined.filter((x) => typeof x === "string") : [];
    return { declined: declined.slice(-20) };
  } catch {
    return { declined: [] };
  }
}

function writePrefs(prefs) {
  const declined = (prefs.declined || []).slice(-20);
  fs.writeFileSync(userFile(PREFS_FILE), JSON.stringify({ declined }), { encoding: "utf8", mode: 0o600 });
}

function encryptionReady() {
  try {
    return safeStorage.isEncryptionAvailable();
  } catch {
    return false;
  }
}

function readSaved() {
  if (!encryptionReady()) return null;
  const file = userFile(LOGIN_FILE);
  if (!fs.existsSync(file)) return null;
  try {
    const plain = safeStorage.decryptString(fs.readFileSync(file));
    const parsed = JSON.parse(plain);
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";
    if (!email || !password) return null;
    return { email, password };
  } catch {
    return null;
  }
}

function writeSaved(email, password) {
  if (!encryptionReady()) {
    throw new Error("Windows encryption is not available on this computer.");
  }
  const enc = safeStorage.encryptString(JSON.stringify({ email, password }));
  fs.writeFileSync(userFile(LOGIN_FILE), enc, { mode: 0o600 });
}

function forgetSaved() {
  const file = userFile(LOGIN_FILE);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

function hasDeclined(email, password) {
  const fp = fingerprint(email, password);
  return readPrefs().declined.includes(fp);
}

function rememberDeclined(email, password) {
  const fp = fingerprint(email, password);
  const prefs = readPrefs();
  if (!prefs.declined.includes(fp)) prefs.declined.push(fp);
  writePrefs(prefs);
}

function clearDeclined(email, password) {
  const fp = fingerprint(email, password);
  const prefs = readPrefs();
  prefs.declined = prefs.declined.filter((item) => item !== fp);
  writePrefs(prefs);
}

module.exports = {
  readSaved,
  writeSaved,
  forgetSaved,
  hasDeclined,
  rememberDeclined,
  clearDeclined,
  encryptionReady,
};
