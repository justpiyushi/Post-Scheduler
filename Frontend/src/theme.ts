type Theme = "light" | "dark";

const storageKey = "scheduler-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

function parseTheme(value: string | null): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

function readPreference(): Theme | null {
  try {
    return parseTheme(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

let preference = readPreference();

export function getTheme(): Theme {
  return preference ?? (systemTheme.matches ? "dark" : "light");
}

function applyTheme() {
  document.documentElement.dataset.theme = getTheme();
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function toggleTheme() {
  preference = getTheme() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, preference);
  } catch {
    // The current tab can still switch themes when storage is unavailable.
  }
  applyTheme();
}

systemTheme.addEventListener("change", applyTheme);
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  preference = readPreference();
  applyTheme();
});
applyTheme();
