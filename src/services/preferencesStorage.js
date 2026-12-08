/**
 * Centralized browser storage service for UI and workspace preferences.
 * Isolates all non-equipment localStorage access away from React components.
 */

function getSafeStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getStoredValue(key, fallback = null) {
  const storage = getSafeStorage();
  if (!storage) {
    return fallback;
  }
  try {
    const value = storage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function setStoredValue(key, value) {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function getStoredJson(key, fallback = null) {
  const raw = getStoredValue(key, null);
  if (raw === null) {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setStoredJson(key, data) {
  try {
    return setStoredValue(key, JSON.stringify(data));
  } catch {
    return false;
  }
}
