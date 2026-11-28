/// <reference types="vitest" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    test: {
      include: [
        'server/modules/identity/identity-phase25.test.ts',
        'server/modules/channels/tests/channel-batch5.test.ts',
        'server/modules/telemetry/tests/telemetry-spooler.test.ts',
        'server/core/runtime/simulation-mode.test.ts',
        // S4: tes lapisan validasi input (T7) dan satu sumber label tab (S1).
        'server/validation.test.ts',
        'src/data/tabLabels.test.ts',
      ],
      globals: true,
      environment: 'node',
    },
    // T1: manualChunks DIHAPUS dengan sengaja. Riwayat project ini mencatat
    // layar putih berulang yang diperbaiki dengan menghapus manualChunks,
    // tetapi config lama sempat kembali (chunk recharts/vendor/dashboards/
    // shared-common). Chunk manual + nama file ber-hash membuat index.html
    // yang ter-cache bisa merujuk ke chunk lama yang sudah tidak ada
    // (404 saat load) sehingga aplikasi tidak render sama sekali.
    // Biarkan Vite/Rollup mengatur chunking secara default.
    build: {},
    server: {
      // Migrasi AI Studio (28 Nov 2026): host/port/allowedHosts dibutuhkan
      // runtime Cloud Run/preview — JANGAN hapus saat sinkronisasi ulang.
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
