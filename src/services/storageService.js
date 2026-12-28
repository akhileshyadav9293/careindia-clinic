const isStorageAvailable = () =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function getItem(key, defaultValue = null) {
  if (!isStorageAvailable()) return defaultValue;

  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue === null ? defaultValue : JSON.parse(storedValue);
  } catch {
    return defaultValue;
  }
}

function setItem(key, value) {
  if (!isStorageAvailable()) return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeItem(key) {
  if (!isStorageAvailable()) return false;

  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function clearStorage() {
  if (!isStorageAvailable()) return false;

  try {
    window.localStorage.clear();
    return true;
  } catch {
    return false;
  }
}

export const storageService = {
  getItem,
  setItem,
  removeItem,
  clearStorage,
};
