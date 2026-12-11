const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("inventoryDesktop", {
  retryOnline: () => ipcRenderer.invoke("retry-online"),
  getSavedLogin: () => ipcRenderer.invoke("saved-login:get"),
  forgetLogin: () => ipcRenderer.invoke("saved-login:forget"),
  offerSave: (payload) => ipcRenderer.invoke("saved-login:offer", payload),
});

function isLoginPath() {
  return window.location.pathname === "/login" || window.location.pathname.endsWith("/login");
}

function setNativeValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (!setter) {
    el.value = value;
  } else {
    setter.call(el, value);
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

let filledOnce = false;
let filling = false;
let pending = null;
let lastPath = window.location.pathname;
let forgetButton = null;

async function fillSavedLogin() {
  if (!isLoginPath() || filledOnce || filling) return;
  const emailEl = document.querySelector('input[type="email"][autocomplete="email"]');
  const passwordEl = document.querySelector('input[autocomplete="current-password"]');
  if (!emailEl || !passwordEl) return;
  if (emailEl.value || passwordEl.value) return;
  filling = true;
  try {
    const saved = await ipcRenderer.invoke("saved-login:get");
    if (!saved?.email || !saved?.password || !isLoginPath()) return;
    if (emailEl.value || passwordEl.value) return;
    setNativeValue(emailEl, saved.email);
    setNativeValue(passwordEl, saved.password);
    window.setTimeout(() => {
      if (emailEl.value === saved.email && passwordEl.value === saved.password) filledOnce = true;
    }, 400);
    ensureForgetButton();
  } finally {
    filling = false;
  }
}

function ensureForgetButton() {
  if (!isLoginPath() || forgetButton) return;
  const passwordEl = document.querySelector('input[autocomplete="current-password"]');
  const form = passwordEl?.closest("form");
  if (!form) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Forget saved login";
  btn.style.cssText =
    "position:fixed;right:16px;bottom:16px;z-index:2147483647;border:1px solid #d5e0da;border-radius:999px;background:#fff;color:#1c2b24;font:600 13px Segoe UI,system-ui,sans-serif;padding:8px 14px;cursor:pointer;box-shadow:0 8px 24px rgba(28,43,36,.12);";
  btn.addEventListener("click", async () => {
    await ipcRenderer.invoke("saved-login:forget");
    const emailEl = document.querySelector('input[type="email"][autocomplete="email"]');
    const passEl = document.querySelector('input[autocomplete="current-password"]');
    if (emailEl) setNativeValue(emailEl, "");
    if (passEl) setNativeValue(passEl, "");
    btn.remove();
    forgetButton = null;
    filledOnce = true;
  });
  document.body.appendChild(btn);
  forgetButton = btn;
}

async function maybeShowForget() {
  if (!isLoginPath()) {
    if (forgetButton) {
      forgetButton.remove();
      forgetButton = null;
    }
    return;
  }
  const saved = await ipcRenderer.invoke("saved-login:get");
  if (saved?.email) ensureForgetButton();
}

document.addEventListener(
  "submit",
  (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const emailEl = form.querySelector('input[type="email"][autocomplete="email"]');
    const passwordEl = form.querySelector('input[autocomplete="current-password"]');
    if (!emailEl || !passwordEl) return;
    const email = emailEl.value.trim();
    const password = passwordEl.value;
    if (!email || !password) return;
    pending = { email, password };
  },
  true
);

function onRouteChange() {
  const path = window.location.pathname;
  if (path === lastPath) return;
  const leftLogin = (lastPath === "/login" || lastPath.endsWith("/login")) && path !== lastPath && !path.endsWith("/login");
  lastPath = path;
  if (leftLogin && pending) {
    const creds = pending;
    pending = null;
    ipcRenderer.invoke("saved-login:offer", creds);
  }
  if (isLoginPath()) {
    filledOnce = false;
    fillSavedLogin();
    maybeShowForget();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const observer = new MutationObserver(() => {
    fillSavedLogin();
    maybeShowForget();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.setInterval(onRouteChange, 400);
  fillSavedLogin();
  maybeShowForget();
});
