"use strict";

const USERS_KEY = "northstar.users.v1";
const SESSION_KEY = "northstar.session.v1";

function readUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function showMessage(element, message, success = false) {
  element.textContent = message;
  element.classList.toggle("success", success);
}

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await crypto.subtle.digest("SHA-256", input));
}

function randomSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return toHex(bytes);
}

function redirectIfSignedIn() {
  if (sessionStorage.getItem(SESSION_KEY)) window.location.replace("dashboard.html");
}

function bindPasswordToggles() {
  document.querySelectorAll("[data-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.toggle);
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.textContent = visible ? "Hide" : "Show";
      button.setAttribute("aria-label", `${visible ? "Hide" : "Show"} password`);
    });
  });
}

async function register(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = document.getElementById("register-message");
  const username = form.elements.username.value.trim();
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const usernameKey = username.toLowerCase();
  showMessage(message, "");

  if (!username || !email || !password) return showMessage(message, "Please complete every field.");
  if (username.length < 3 || username.length > 30) return showMessage(message, "Username must be between 3 and 30 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showMessage(message, "Enter a valid email address.");
  if (password.length < 8 || !/\d/.test(password)) return showMessage(message, "Use at least 8 characters and include a number.");

  const users = readUsers();
  if (users.some(user => user.username.toLowerCase() === usernameKey || user.email.toLowerCase() === email)) {
    return showMessage(message, "That username or email is already registered. Try signing in.");
  }

  try {
    const salt = randomSalt();
    const passwordHash = await hashPassword(password, salt);
    users.push({ username, email, salt, passwordHash });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    showMessage(message, "Account created. Taking you to sign in…", true);
    form.reset();
    window.setTimeout(() => { window.location.href = "index.html"; }, 850);
  } catch {
    showMessage(message, "Secure password hashing is unavailable in this browser context. Open the project on localhost or HTTPS.");
  }
}

async function login(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const message = document.getElementById("login-message");
  const identity = form.elements.identity.value.trim().toLowerCase();
  const password = form.elements.password.value;
  showMessage(message, "");
  if (!identity || !password) return showMessage(message, "Enter your username or email and password.");

  try {
    const user = readUsers().find(candidate => candidate.username.toLowerCase() === identity || candidate.email.toLowerCase() === identity);
    const suppliedHash = await hashPassword(password, user?.salt || "invalid-user-salt");
    if (!user || suppliedHash !== user.passwordHash) return showMessage(message, "We couldn’t sign you in with those details. Check them and try again.");
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username }));
    window.location.href = "dashboard.html";
  } catch {
    showMessage(message, "Sign in is unavailable in this browser context. Open the project on localhost or HTTPS.");
  }
}

function protectDashboard() {
  let session;
  try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { session = null; }
  if (!session?.username) {
    window.location.replace("index.html");
    return;
  }
  document.body.classList.add("authenticated");
  document.getElementById("dashboard-name").textContent = session.username;
  document.getElementById("logout-button").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindPasswordToggles();
  const page = document.body.dataset.page;
  if (page === "login") {
    redirectIfSignedIn();
    document.getElementById("login-form").addEventListener("submit", login);
  }
  if (page === "register") {
    redirectIfSignedIn();
    const password = document.getElementById("register-password");
    password.addEventListener("input", () => {
      document.getElementById("rule-length").classList.toggle("valid", password.value.length >= 8);
      document.getElementById("rule-number").classList.toggle("valid", /\d/.test(password.value));
    });
    document.getElementById("register-form").addEventListener("submit", register);
  }
  if (page === "dashboard") protectDashboard();
});
