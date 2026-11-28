/**
 * @file telemetry-spooler.test.ts
 * @description Unit tests for Enterprise Telemetry Durability Spooler (Phase 27.1).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { TelemetrySpooler } from '../telemetry-spooler';
import { TelemetryBus } from '../../../core/telemetry/telemetry-bus';
import { TelemetryEnvelope } from '../../../connectors/core/telemetry-envelope';

describe('Phase 27.1: Telemetry Durability Spooler', () => {
  const testDir = path.join(process.cwd(), 'data', 'test_telemetry');
  const testFilePath = path.join(testDir, 'telemetry_test.ndjson');

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
    fs.mkdirSync(testDir, { recursive: true });
    TelemetrySpooler.resetInstance();
    TelemetryBus.getInstance().clearAllState();
  });

  afterEach(() => {
    TelemetrySpooler.resetInstance();
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  const createSampleEnvelope = (id: string, connector = 'custom_test'): TelemetryEnvelope => ({
    id,
    timestamp: new Date().toISOString(),
    source: 'test_producer',
    connector,
    version: '1.0.0',
    quality: { confidence: 1.0, freshness: 1.0, latencyMs: 5, isCached: false },
    payload: connector === 'youtube' 
      ? { views: 42000, watchTimeHours: 120, subscribersGained: 5 }
      : { metric: 'views', value: 42000 },
    metadata: { schemaVersion: '1.0.0', correlationId: `corr_${id}` }
  });

  it('TEST 1: Append — should persist published telemetry envelope to NDJSON file', async () => {
    const spooler = new TelemetrySpooler({ filePath: testFilePath });
    await spooler.initialize();

    const sample = createSampleEnvelope('evt_test_001');
    await spooler.appendToFile(sample);

    expect(fs.existsSync(testFilePath)).toBe(true);
    const content = fs.readFileSync(testFilePath, 'utf8').trim();
    const parsed = JSON.parse(content);
    expect(parsed.id).toBe('evt_test_001');
    expect(parsed.connector).toBe('custom_test');
    expect(parsed.payload.metric).toBe('views');

    spooler.shutdown();
  });

  it('TEST 2: Multiple Events — should append multiple envelopes line-by-line in order', async () => {
    const spooler = new TelemetrySpooler({ filePath: testFilePath });
    await spooler.initialize();

    const events = [
      createSampleEnvelope('evt_001', 'stripe'),
      createSampleEnvelope('evt_002', 'youtube'),
      createSampleEnvelope('evt_003', 'ga4')
    ];

    for (const evt of events) {
      await spooler.appendToFile(evt);
    }

    const lines = fs.readFileSync(testFilePath, 'utf8').trim().split('\n');
    expect(lines.length).toBe(3);

    const parsed0 = JSON.parse(lines[0]);
    const parsed1 = JSON.parse(lines[1]);
    const parsed2 = JSON.parse(lines[2]);

    expect(parsed0.id).toBe('evt_001');
    expect(parsed1.id).toBe('evt_002');
    expect(parsed2.id).toBe('evt_003');

    spooler.shutdown();
  });

  it('TEST 3: Restart Simulation — should recover persisted envelopes after spooler reset', async () => {
    // Process A: Writes 3 events to disk
    const spoolerA = new TelemetrySpooler({ filePath: testFilePath });
    await spoolerA.initialize();

    await spoolerA.appendToFile(createSampleEnvelope('evt_restart_1'));
    await spoolerA.appendToFile(createSampleEnvelope('evt_restart_2'));
    await spoolerA.appendToFile(createSampleEnvelope('evt_restart_3'));
    spoolerA.shutdown();

    // Reset in-memory telemetry state to simulate process shutdown
    TelemetryBus.getInstance().clearAllState();
    expect(TelemetryBus.getInstance().replay().length).toBe(0);

    // Process B: Reboots and initializes spooler
    const spoolerB = new TelemetrySpooler({ filePath: testFilePath });
    const recoveryResult = await spoolerB.initialize();

    expect(recoveryResult.recoveredCount).toBe(3);
    const replayed = TelemetryBus.getInstance().replay();
    expect(replayed.length).toBe(3);
    expect(replayed.map(e => e.id)).toEqual(['evt_restart_1', 'evt_restart_2', 'evt_restart_3']);

    spoolerB.shutdown();
  });

  it('TEST 4: Corrupted Line — should skip corrupted records and recover valid envelopes safely', async () => {
    const valid1 = JSON.stringify(createSampleEnvelope('evt_valid_1'));
    const corrupted = '<<<NOT_A_VALID_JSON_STRING>>>';
    const valid2 = JSON.stringify(createSampleEnvelope('evt_valid_2'));

    fs.writeFileSync(testFilePath, `${valid1}\n${corrupted}\n${valid2}\n`, 'utf8');

    const spooler = new TelemetrySpooler({ filePath: testFilePath });
    const result = await spooler.initialize();

    expect(result.recoveredCount).toBe(2);
    const replayed = TelemetryBus.getInstance().replay();
    expect(replayed.length).toBe(2);
    expect(replayed.map(e => e.id)).toEqual(['evt_valid_1', 'evt_valid_2']);

    spooler.shutdown();
  });

  it('TEST 5: Duplicate Protection — should prevent duplicate event IDs from double appending', async () => {
    const spooler = new TelemetrySpooler({ filePath: testFilePath });
    await spooler.initialize();

    const sample = createSampleEnvelope('evt_dup_001');
    spooler.handleEvent(sample);
    spooler.handleEvent(sample); // duplicate invocation

    // Wait for queue flush
    await new Promise((resolve) => setTimeout(resolve, 60));

    const lines = fs.readFileSync(testFilePath, 'utf8').trim().split('\n');
    expect(lines.length).toBe(1);

    spooler.shutdown();
  });

  it('TEST 6: Write Failure — should suppress disk errors without crashing or throwing', async () => {
    const invalidPath = '/dev/null/impossible_file_path.ndjson';
    const spooler = new TelemetrySpooler({ filePath: invalidPath });
    await spooler.initialize();

    expect(() => {
      spooler.handleEvent(createSampleEnvelope('evt_fail_test'));
    }).not.toThrow();

    await new Promise((resolve) => setTimeout(resolve, 50));
    spooler.shutdown();
  });

  it('TEST 7: Size Limit & Rotation — should rotate spool file when exceeding maximum byte threshold', async () => {
    const spooler = new TelemetrySpooler({ filePath: testFilePath, maxLogSizeBytes: 250 });
    await spooler.initialize();

    await spooler.appendToFile(createSampleEnvelope('evt_rot_1'));
    await spooler.appendToFile(createSampleEnvelope('evt_rot_2'));
    await spooler.appendToFile(createSampleEnvelope('evt_rot_3'));

    const dirFiles = fs.readdirSync(testDir);
    const hasBackup = dirFiles.some(f => f.includes('.bak'));
    expect(hasBackup).toBe(true);

    spooler.shutdown();
  });

  it('TEST 8: Existing Telemetry Regression — TelemetryBus replay and health reports work normally', async () => {
    const spooler = new TelemetrySpooler({ filePath: testFilePath });
    await spooler.initialize();

    const bus = TelemetryBus.getInstance();
    const event = createSampleEnvelope('evt_bus_regression', 'youtube');
    await bus.publish(event);

    const replayed = bus.replay(5);
    expect(replayed.some(e => e.id === 'evt_bus_regression')).toBe(true);

    spooler.shutdown();
  });
});
