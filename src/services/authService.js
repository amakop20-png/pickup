/**
 * Pickup Local Authentication Service (Backend-Ready)
 *
 * NOTE: This is a temporary browser-based development service.
 * It uses Web Crypto SHA-256 with a per-user salt so plain-text passwords
 * are NOT stored in localStorage. This is NOT production-grade security;
 * replace these functions with real backend API calls when the server is ready.
 *
 * Storage separation:
 *   - pickup_accounts : Registered user accounts (persists across logouts)
 *   - pickup_session  : Active authenticated session (cleared on logout)
 */

const ACCOUNTS_KEY = 'pickup_accounts';
const SESSION_KEY = 'pickup_session';

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/restriction errors in dev
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function generateSalt() {
  if (window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  }
  // Fallback for non-secure contexts
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fb-${Math.abs(hash).toString(16)}`;
}

function sanitizeUser(account) {
  if (!account) return null;
  const { passwordHash: _ph, salt: _s, ...safeProfile } = account;
  return safeProfile;
}

function getAccounts() {
  return readJson(ACCOUNTS_KEY, []);
}

export async function registerUser({ fullName, email, password, phone = '', street = 'Aba Road' }) {
  const trimmedName = (fullName || '').trim();
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (trimmedName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const accounts = getAccounts();
  if (accounts.some((acc) => acc.email === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please log in instead.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    id: `usr_${Date.now()}`,
    fullName: trimmedName,
    email: normalizedEmail,
    phone: phone.trim() || '0803 123 4567',
    street: street || 'Aba Road',
    houseNumber: 'Plot 14',
    gateNote: 'Leave tied bags beside the black gate by 6:30 AM.',
    memberSince: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    plan: 'Weekly Doorstep Pass',
    salt,
    passwordHash,
  };

  writeJson(ACCOUNTS_KEY, [...accounts, newAccount]);
  return sanitizeUser(newAccount);
}

export async function loginUser({ email, password }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const accounts = getAccounts();
  const matched = accounts.find((acc) => acc.email === normalizedEmail);
  if (!matched) {
    throw new Error('No account found with this email. Please sign up first.');
  }

  const candidateHash = await hashPassword(password, matched.salt);
  if (candidateHash !== matched.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  writeJson(SESSION_KEY, {
    userId: matched.id,
    createdAt: new Date().toISOString(),
  });

  return sanitizeUser(matched);
}

export function logoutUser() {
  removeKey(SESSION_KEY);
}

export function getCurrentUser() {
  const session = readJson(SESSION_KEY, null);
  if (!session?.userId) return null;
  const accounts = getAccounts();
  const matched = accounts.find((acc) => acc.id === session.userId);
  return sanitizeUser(matched);
}

export function updateCurrentUser(updates) {
  const session = readJson(SESSION_KEY, null);
  if (!session?.userId) return null;

  const accounts = getAccounts();
  const idx = accounts.findIndex((acc) => acc.id === session.userId);
  if (idx === -1) return null;

  const { passwordHash: _ph, salt: _s, id: _id, ...safeUpdates } = updates || {};
  const updated = { ...accounts[idx], ...safeUpdates };
  accounts[idx] = updated;
  writeJson(ACCOUNTS_KEY, accounts);
  return sanitizeUser(updated);
}

export function deleteCurrentUser() {
  const session = readJson(SESSION_KEY, null);
  if (!session?.userId) return;
  const nextAccounts = getAccounts().filter((acc) => acc.id !== session.userId);
  writeJson(ACCOUNTS_KEY, nextAccounts);
  removeKey(SESSION_KEY);
}
