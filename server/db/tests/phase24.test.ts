// T6: file ini dulu "PHASE 24 - ZERO-DOWNTIME MIGRATION CONSISTENCY TEST SUITE"
// yang menguji migrasi JSON -> Postgres lewat MockPgClient
// (server/db/migration.ts) dan skema Drizzle (server/db/schema.ts).
// Ketiganya dihapus di T6 karena tidak pernah dipakai aplikasi
// (unreachable dari entry point; migrasi tidak pernah dijalankan di luar test).
// Yang tersisa adalah test untuk provider database yang BENAR-BENAR hidup:
// JsonDatabaseProvider, PostgresDatabaseProvider, RepositoryRouter,
// ConfigManager — plus pengecekan file JSON sumber tetap ada.
import { PostgresDatabaseProvider } from '../../core/eaos/database/providers/postgres-provider';
import { JsonDatabaseProvider } from '../../core/eaos/database/providers/json-provider';
import { RepositoryRouter } from '../../core/eaos/database/repository-router';
import { ConfigManager } from '../../core/eaos/config/config-manager';
import { getDB, saveDB } from '../../db';
import fs from 'fs';
import os from 'os';
import path from 'path';

async function runTests() {
  console.log('========================================================================');
  console.log('=== PHASE 24 - DATABASE PROVIDER SELECTION TEST SUITE (T6) ===');
  console.log('========================================================================');

  let passed = 0;
  let failed = 0;
  let skipped = 0;

  // T2: isolasi — JANGAN PERNAH menulis data/app_db.json asli dari test.
  // Salin DB asli ke file temp dan arahkan YT_APP_DB_PATH ke sana
  // (resolusi path di server/db.ts lazy, jadi assignment di sini — sebelum
  // getDB() pertama — sudah cukup). Tarian backup/restore DB asli dihapus:
  // file asli tidak disentuh sama sekali, temp dihapus di finally.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-phase24-'));
  const tmpDbPath = path.join(tmpDir, 'app_db.json');
  if (fs.existsSync('./data/app_db.json')) {
    fs.copyFileSync('./data/app_db.json', tmpDbPath);
  }
  process.env.YT_APP_DB_PATH = tmpDbPath;

  const originalDb = JSON.parse(JSON.stringify(getDB()));

  const resetDbToPristine = () => {
    saveDB(JSON.parse(JSON.stringify(originalDb)));
  };

  const cleanupTempDb = () => {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  };

  const test = async (name: string, fn: () => Promise<void>) => {
    resetDbToPristine(); // isolated clean slate for every test case
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err: any) {
      if (err.message === 'SKIPPED') {
         console.log(`[SKIP] ${name}`);
         skipped++;
      } else {
         console.error(`[FAIL] ${name}:`, err);
         failed++;
      }
    }
  };

  try {
    await test('1. JSON backend initializes', async () => {
      const provider = JsonDatabaseProvider.getInstance();
      await provider.initialize();
      const health = await provider.health();
      if (health.status !== 'HEALTHY') {
        throw new Error('JSON provider unhealthy');
      }
    });

    await test('2. PostgreSQL backend initializes safely', async () => {
      const provider = PostgresDatabaseProvider.getInstance();
      await provider.initialize();
      const health = await provider.health();
      if (!['HEALTHY', 'DEGRADED'].includes(health.status)) {
        throw new Error('Postgres provider unhealthy');
      }
    });

    await test('3. Backend selection works (Default is JSON)', async () => {
      const router = RepositoryRouter.getInstance();
      const provider = router.getActiveProvider();
      if (!(provider instanceof JsonDatabaseProvider)) {
        throw new Error('Default provider should be JSON');
      }
    });

    await test('4. Backend selection works (POSTGRES)', async () => {
      ConfigManager.getInstance().set('DB_PROVIDER', 'postgres');
      const router = RepositoryRouter.getInstance();
      const provider = router.getActiveProvider();
      if (!(provider instanceof PostgresDatabaseProvider)) {
        throw new Error('Should switch to postgres');
      }
      ConfigManager.getInstance().set('DB_PROVIDER', 'json'); // reset
    });

    await test('5. Invalid DB_PROVIDER safely falls back to JSON', async () => {
      ConfigManager.getInstance().set('DB_PROVIDER', 'invalid-provider-name');
      const router = RepositoryRouter.getInstance();
      const provider = router.getActiveProvider();
      if (!(provider instanceof JsonDatabaseProvider)) {
        throw new Error('Invalid DB_PROVIDER should fall back to JSON');
      }
      ConfigManager.getInstance().set('DB_PROVIDER', 'json'); // reset
    });

    await test('6. Source JSON remains intact', async () => {
      if (!fs.existsSync('./data/app_db.json')) {
        throw new Error('Source JSON database file was deleted');
      }
    });

  } finally {
    cleanupTempDb();
  }

  console.log('========================================================================');
  console.log('=== TEST SUITE RUN COMPLETED ===');
  console.log(`TOTAL EXECUTED: ${passed + failed + skipped}`);
  console.log(`TOTAL PASSED:   ${passed}`);
  console.log(`TOTAL FAILED:   ${failed}`);
  console.log(`TOTAL SKIPPED:  ${skipped}`);
  console.log('========================================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal test runner crash:', err);
  process.exit(1);
});
