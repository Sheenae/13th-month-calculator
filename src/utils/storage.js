const SAVED_KEY = "thirteenth-month-calc:saved";
const THEME_KEY = "thirteenth-month-calc:theme";

export function getSavedCalculations() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCalculation(entry) {
  const list = getSavedCalculations();
  list.unshift({ id: crypto.randomUUID(), savedAt: Date.now(), ...entry });
  const trimmed = list.slice(0, 20);
  localStorage.setItem(SAVED_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function deleteCalculation(id) {
  const list = getSavedCalculations().filter((c) => c.id !== id);
  localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  return list;
}

export function getStoredTheme() {
  return localStorage.getItem(THEME_KEY);
}

export function setStoredTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

/** Encodes the current form state into a URL-safe base64 string for shareable links. */
export function encodeStateToParam(state) {
  const json = JSON.stringify(state);
  return btoa(encodeURIComponent(json));
}

export function decodeStateFromParam(param) {
  try {
    const json = decodeURIComponent(atob(param));
    return JSON.parse(json);
  } catch {
    return null;
  }
}
