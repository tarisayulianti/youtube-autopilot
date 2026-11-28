/**
 * @file auth-required.ts
 * @description K5 — Sinyal global "login Google dulu".
 *
 * Dipicu oleh fetch helper (dedupedFetch / safeFetch*) ketika server
 * menjawab HTTP 401 (session cookie tidak ada / tidak valid dan tidak ada
 * Bearer APP_API_KEY). App.tsx berlangganan sinyal ini dan menampilkan
 * banner login yang jelas — supaya UI tidak gagal diam-diam dan tidak
 * menampilkan data kosong seolah-olah tidak ada data.
 *
 * Sinyal hanya dikirim sekali per transisi (belum-login -> login-dibutuhkan);
 * setelah login berhasil, panggil clearAuthRequired() supaya 401 berikutnya
 * (mis. sesi kedaluwarsa) bisa memberi sinyal lagi.
 */

type AuthRequiredListener = () => void;

let authRequired = false;
const listeners = new Set<AuthRequiredListener>();

export function notifyAuthRequired(): void {
  if (authRequired) return;
  authRequired = true;
  listeners.forEach((cb) => {
    try {
      cb();
    } catch (err) {
      console.error("[auth-required] Listener error:", err);
    }
  });
}

export function isAuthRequired(): boolean {
  return authRequired;
}

export function onAuthRequired(cb: AuthRequiredListener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function clearAuthRequired(): void {
  authRequired = false;
}
