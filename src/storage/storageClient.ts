import type { EnvelopeV1 } from './schemas';

export interface StorageReadResult<T> {
  value: T;
  fromStorage: boolean;
  corruptedDetected: boolean;
  storageAvailable: boolean;
}

export interface StorageWriteResult {
  ok: boolean;
  error?: string;
}

function resolveStorage(explicitStorage?: Storage): Storage | null {
  if (explicitStorage) {
    return explicitStorage;
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }

  return null;
}

export function removeStorageKey(
  key: string,
  storage?: Storage,
): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }

  try {
    target.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readValidatedStorage<T>(
  key: string,
  validator: (raw: unknown) => T | null,
  fallback: T,
  storage?: Storage,
): StorageReadResult<T> {
  const target = resolveStorage(storage);
  if (!target) {
    return {
      value: fallback,
      fromStorage: false,
      corruptedDetected: false,
      storageAvailable: false,
    };
  }

  let rawText: string | null = null;
  try {
    rawText = target.getItem(key);
  } catch {
    return {
      value: fallback,
      fromStorage: false,
      corruptedDetected: false,
      storageAvailable: false,
    };
  }

  if (rawText === null) {
    return {
      value: fallback,
      fromStorage: false,
      corruptedDetected: false,
      storageAvailable: true,
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    const validated = validator(parsed);
    if (validated === null) {
      removeStorageKey(key, target);
      return {
        value: fallback,
        fromStorage: false,
        corruptedDetected: true,
        storageAvailable: true,
      };
    }

    return {
      value: validated,
      fromStorage: true,
      corruptedDetected: false,
      storageAvailable: true,
    };
  } catch {
    removeStorageKey(key, target);
    return {
      value: fallback,
      fromStorage: false,
      corruptedDetected: true,
      storageAvailable: true,
    };
  }
}

export function writeValidatedStorage<T>(
  key: string,
  data: T,
  storage?: Storage,
): StorageWriteResult {
  const target = resolveStorage(storage);
  if (!target) {
    return {
      ok: false,
      error: 'Browser storage is unavailable in this environment.',
    };
  }

  const envelope: EnvelopeV1<T> = {
    version: 1,
    updatedAt: new Date().toISOString(),
    data,
  };

  try {
    target.setItem(key, JSON.stringify(envelope));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to save data to browser storage.';
    return {
      ok: false,
      error: message,
    };
  }
}
