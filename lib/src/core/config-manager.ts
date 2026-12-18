/**
 * Config Manager - Plugin and SDK configuration with SSR safety
 */

import { STORAGE_KEYS } from './constants.js';

function isBrowser() {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

export class ConfigManager {
  private _appId: string;
  private _storagePrefix: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- config values are arbitrary JSON and are exposed as `any` by get()/getAll() in the 1.x API
  private _configs: Map<string, any>;
  constructor({ appId, storagePrefix }) {
    this._appId = appId;
    this._storagePrefix = storagePrefix;
    this._configs = new Map();
  }

  async init() {
    if (!isBrowser()) return;

    try {
      const raw = localStorage.getItem(`${this._storagePrefix}:${STORAGE_KEYS.CONFIG}`);
      if (raw) {
        const data = JSON.parse(raw);
        for (const [key, value] of Object.entries(data)) {
          this._configs.set(key, value);
        }
      }
    } catch {
      // ignore
    }
  }

  get(key, defaultValue = undefined) {
    return this._configs.get(key) ?? defaultValue;
  }

  set(key, value) {
    this._configs.set(key, value);
    this._persist();
  }

  getAll() {
    return Object.fromEntries(this._configs);
  }

  remove(key) {
    this._configs.delete(key);
    this._persist();
  }

  _persist() {
    if (!isBrowser()) return;

    try {
      const data = Object.fromEntries(this._configs);
      localStorage.setItem(`${this._storagePrefix}:${STORAGE_KEYS.CONFIG}`, JSON.stringify(data));
    } catch {
      // ignore
    }
  }
}
