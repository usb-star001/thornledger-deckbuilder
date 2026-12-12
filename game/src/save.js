// Run persistence in localStorage: a refresh resumes the run.
const SAVE_KEY = "thornledger-save-v1";
const MUTE_KEY = "thornledger-muted";

export function saveRun(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (err) {
    return false;
  }
  return true;
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.run || !parsed.run.deck) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

export function clearRun() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    return;
  }
}

export function hasSave() {
  return loadRun() !== null;
}

export function saveMuted(value) {
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch (err) {
    return;
  }
}

export function loadMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch (err) {
    return false;
  }
}
