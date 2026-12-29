const STORAGE_KEYS = {
  profile: 'obsidian_portfolio_profile_v3',
  projects: 'obsidian_portfolio_projects_v3',
  experience: 'obsidian_portfolio_experience_v3',
} as const;

export function loadStoredJson<T>(key: keyof typeof STORAGE_KEYS, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStoredJson<T>(key: keyof typeof STORAGE_KEYS, value: T): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearStoredKey(key: keyof typeof STORAGE_KEYS): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS[key]);
  } catch {
    // Ignore
  }
}
