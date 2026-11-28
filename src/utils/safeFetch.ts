/**
 * Safe fetch utility helpers to ensure malformed backend responses never crash React.
 */

import { notifyAuthRequired } from "./auth-required";

const recentFetchErrorTimestamps = new Map<string, number>();
const FETCH_ERROR_LOG_COOLDOWN_MS = 30_000;

function logFetchIssue(level: 'warn' | 'error', key: string, message: string, detail?: unknown) {
  const now = Date.now();
  const last = recentFetchErrorTimestamps.get(key) || 0;
  if (now - last < FETCH_ERROR_LOG_COOLDOWN_MS) return;
  recentFetchErrorTimestamps.set(key, now);
  if (recentFetchErrorTimestamps.size > 200) {
    recentFetchErrorTimestamps.clear();
  }
  if (level === 'warn') {
    console.warn(message);
  } else {
    console.error(message, detail);
  }
}

export async function safeFetchArray<T>(
  url: string,
  options?: RequestInit,
  fallback: T[] = []
): Promise<T[]> {
  try {
    // K5: kirim cookie session same-origin secara eksplisit.
    const res = await fetch(url, { credentials: "same-origin", ...options });
    if (res.status === 401) {
      // K5: belum login — beri sinyal ke UI (banner "login Google dulu").
      notifyAuthRequired();
    }
    if (!res.ok) {
      logFetchIssue('warn', `warn:${url}:${res.status}`, `safeFetchArray failed: ${url} returned status ${res.status}`);
      return fallback;
    }
    const data = await res.json();
    return Array.isArray(data) ? data : fallback;
  } catch (err) {
    logFetchIssue('error', `err:${url}`, `safeFetchArray encountered error for ${url}:`, err);
    return fallback;
  }
}

export async function safeFetchObject<T>(
  url: string,
  options?: RequestInit,
  fallback: T = {} as T
): Promise<T> {
  try {
    // K5: kirim cookie session same-origin secara eksplisit.
    const res = await fetch(url, { credentials: "same-origin", ...options });
    if (res.status === 401) {
      // K5: belum login — beri sinyal ke UI (banner "login Google dulu").
      notifyAuthRequired();
    }
    if (!res.ok) {
      logFetchIssue('warn', `warn:${url}:${res.status}`, `safeFetchObject failed: ${url} returned status ${res.status}`);
      return fallback;
    }
    const data = await res.json();
    return data && typeof data === 'object' && !Array.isArray(data) ? data : fallback;
  } catch (err) {
    logFetchIssue('error', `err:${url}`, `safeFetchObject encountered error for ${url}:`, err);
    return fallback;
  }
}

export async function safeFetchState<T>(
  url: string,
  options?: RequestInit,
  fallback: T = {} as T
): Promise<{ data: T; error: boolean }> {
  try {
    // K5: kirim cookie session same-origin secara eksplisit.
    const res = await fetch(url, { credentials: "same-origin", ...options });
    if (res.status === 401) {
      // K5: belum login — beri sinyal ke UI (banner "login Google dulu").
      notifyAuthRequired();
    }
    if (!res.ok) {
      logFetchIssue('warn', `warn:${url}:${res.status}`, `safeFetchState failed: ${url} returned status ${res.status}`);
      return { data: fallback, error: true };
    }
    const data = await res.json();
    const isValid = data && typeof data === 'object';
    return {
      data: (isValid ? data : fallback) as T,
      error: !isValid,
    };
  } catch (err) {
    logFetchIssue('error', `err:${url}`, `safeFetchState encountered error for ${url}:`, err);
    return { data: fallback, error: true };
  }
}

/**
 * Validates if the given target is an array, otherwise returns the fallback.
 * Safe guard before calling .map(), .sort(), .some(), .filter(), .reduce(), .find()
 */
export function safeArray<T = any>(target: any, fallback: T[] = []): T[] {
  return Array.isArray(target) ? target : fallback;
}

/**
 * Validates if the given target is an object (and not null/array), otherwise returns the fallback.
 */
export function safeObject<T>(target: any, fallback: T = {} as T): T {
  return target && typeof target === 'object' && !Array.isArray(target) ? target : fallback;
}
