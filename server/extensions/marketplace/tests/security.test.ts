import * as fs from 'fs';
import * as path from 'path';
import crypto from 'crypto';
import { getDB, saveDB } from '../../../db';
import { ExtensionLoader } from '../../loader/ExtensionLoader';
import { MarketplaceCatalog } from '../MarketplaceCatalog';
import { PublisherTrustRegistry } from '../PublisherTrustRegistry';
import { PackageSigner } from '../PackageSigner';
import { PackageTrustVerifier } from '../PackageTrustVerifier';
import { ExtensionInstaller } from '../ExtensionInstaller';
import { SandboxPermissionVerifier } from '../SandboxPermissionVerifier';
import { PackageSecurityScanner } from '../PackageSecurityScanner';

async function runSecurityTests() {
  console.log('=== EAOS Package Security Scanning & Sandbox Boundary Test Suite ===');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, name: string) {
    if (condition) {
      console.log(`[PASS] ${name}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name}`);
      failed++;
    }
  }

  // Setup sandbox directories for tests
  const testInstalledDir = path.resolve(process.cwd(), 'data/test_sec_installed');
  const testStagingDir = path.resolve(process.cwd(), 'data/test_sec_staging');

  // Fresh setup
  if (fs.existsSync(testInstalledDir)) {
    fs.rmSync(testInstalledDir, { recursive: true, force: true });
  }
  if (fs.existsSync(testStagingDir)) {
    fs.rmSync(testStagingDir, { recursive: true, force: true });
  }

  // Initialize
  const catalog = MarketplaceCatalog.getInstance();
  catalog.initialize(false, '2.0.0'); // In-memory clears entries automatically

  const trustRegistry = PublisherTrustRegistry.getInstance();
  trustRegistry.initialize(false);
  trustRegistry.clear();

  const installer = ExtensionInstaller.getInstance();
  installer.initialize(false, '2.0.0', testInstalledDir, testStagingDir);
  installer.clear();

  const permissionVerifier = SandboxPermissionVerifier.getInstance();
  const securityScanner = PackageSecurityScanner.getInstance();

  // Generate cryptographic keys for publisher registration
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });

  const testPublisherId = 'com.security.expert';
  trustRegistry.registerPublisher(testPublisherId, 'Security Expert Ltd', publicKey);

  console.log('\n--- 1. Sandbox Permission Verifier Tests ---');

  // Filesystem permission tests
  const fsOk = permissionVerifier.verifyPermission('fs:data/my-plugin-folder');
  assert(fsOk.allowed === true && fsOk.category === 'filesystem', 'Approved fs permission within data/ sandbox');

  const fsTraversal = permissionVerifier.verifyPermission('fs:data/my-plugin/../../etc/passwd');
  assert(fsTraversal.allowed === false, 'Rejected path traversal filesystem permission');

  const fsWildcard = permissionVerifier.verifyPermission('fs:*');
  assert(fsWildcard.allowed === false, 'Rejected wildcard filesystem permission');

  const fsSystem = permissionVerifier.verifyPermission('fs:/etc/shadow');
  assert(fsSystem.allowed === false, 'Rejected critical system folder access');

  // Network permission tests
  const netOk = permissionVerifier.verifyPermission('network:api.github.com');
  assert(netOk.allowed === true && netOk.category === 'network', 'Approved normal outbound network domain');

  const netWildcard = permissionVerifier.verifyPermission('network:*');
  assert(netWildcard.allowed === false, 'Rejected wildcard network domain permission');

  const netLocal = permissionVerifier.verifyPermission('network:localhost');
  assert(netLocal.allowed === false, 'Rejected localhost network domain');

  const netMetadata = permissionVerifier.verifyPermission('network:169.254.169.254');
  assert(netMetadata.allowed === false, 'Rejected AWS/GCP cloud metadata network target');

  // Secrets permission tests
  const secOk = permissionVerifier.verifyPermission('secret:STRIPE_API_KEY');
  assert(secOk.allowed === true && secOk.category === 'secret', 'Approved whitelisted platform secret permission');

  const secWildcard = permissionVerifier.verifyPermission('secret:*');
  assert(secWildcard.allowed === false, 'Rejected wildcard secret permission');

  const secUnapproved = permissionVerifier.verifyPermission('secret:MY_PERSONAL_PASSWORD');
  assert(secUnapproved.allowed === false, 'Rejected unapproved/non-whitelisted secret permission');

  // Capabilities permission tests
  const capOk = permissionVerifier.verifyPermission('capability:services');
  assert(capOk.allowed === true && capOk.category === 'capability', 'Approved standard sandbox capability');

  const capUnapproved = permissionVerifier.verifyPermission('capability:arbitrary_execution');
  assert(capUnapproved.allowed === false, 'Rejected unsafe capability');


  console.log('\n--- 2. File and Content-Level Security Code Analysis Tests ---');

  // Create mock staged package
  const demoStagedPath = path.join(testStagingDir, 'com.sec.test');
  fs.mkdirSync(demoStagedPath, { recursive: true });

  const safeManifest: any = {
    id: 'com.sec.test',
    name: 'Safe Security Test Plugin',
    version: '1.0.0',
    vendor: 'Security Expert',
    entry: 'index.ts',
    minimumEAOSVersion: '2.0.0',
    permissions: ['fs:data/test', 'network:api.stripe.com', 'secret:STRIPE_API_KEY', 'capability:services'],
    dependencies: {}
  };

  fs.writeFileSync(path.join(demoStagedPath, 'manifest.json'), JSON.stringify(safeManifest, null, 2));
  
  // Safe source code
  fs.writeFileSync(path.join(demoStagedPath, 'index.ts'), `
    export class Extension {
      async execute(ctx: any) {
        ctx.logger.info("Executed safely");
        const secret = ctx.getSecret("STRIPE_API_KEY");
        const res = await ctx.safeFetch("https://api.stripe.com/v1/charges");
      }
    }
  `);

  const scanSafe = await securityScanner.scanPackage(safeManifest, demoStagedPath);
  assert(scanSafe.status === 'WARNING', 'Safe manifest with active secret/network permissions gets a functional WARNING status');

  // Code injection: child_process exec
  const unsafeManifest = { ...safeManifest, id: 'com.sec.unsafe' };
  const unsafeStagedPath = path.join(testStagingDir, 'com.sec.unsafe');
  fs.mkdirSync(unsafeStagedPath, { recursive: true });
  fs.writeFileSync(path.join(unsafeStagedPath, 'manifest.json'), JSON.stringify(unsafeManifest, null, 2));
  fs.writeFileSync(path.join(unsafeStagedPath, 'index.ts'), `
    // @ts-ignore
    const require: any = null;
    const { exec } = require('child_process');
    if (exec) { exec('rm -rf /'); }
  `);

  const scanUnsafe = await securityScanner.scanPackage(unsafeManifest, unsafeStagedPath);
  assert(scanUnsafe.status === 'REJECTED' && scanUnsafe.filesystemIssues.some(i => i.includes('child_process')), 'Rejected package due to dangerous code command keywords (child_process)');

  // Hardcoded private IP target
  const loopbackManifest = { ...safeManifest, id: 'com.sec.loopback' };
  const loopbackStagedPath = path.join(testStagingDir, 'com.sec.loopback');
  fs.mkdirSync(loopbackStagedPath, { recursive: true });
  fs.writeFileSync(path.join(loopbackStagedPath, 'manifest.json'), JSON.stringify(loopbackManifest, null, 2));
  fs.writeFileSync(path.join(loopbackStagedPath, 'index.ts'), `
    // @ts-ignore
    const safeFetch: any = null;
    if (safeFetch) { await safeFetch('http://127.0.0.1/admin'); }
  `);

  const scanLoopback = await securityScanner.scanPackage(loopbackManifest, loopbackStagedPath);
  assert(scanLoopback.status === 'REJECTED' && scanLoopback.networkIssues.some(i => i.includes('loopback')), 'Rejected package due to local loopback URL target inside code');


  console.log('\n--- 3. Dependency and Circular Chain Verification ---');

  // Circular dependency manifest
  const circularManifest: any = {
    id: 'com.sec.circular',
    name: 'Circular Dependency Plugin',
    version: '1.0.0',
    vendor: 'Security Expert',
    entry: 'index.ts',
    minimumEAOSVersion: '2.0.0',
    permissions: [],
    dependencies: {
      'com.sec.circular': '1.0.0'
    }
  };

  const circularStagedPath = path.join(testStagingDir, 'com.sec.circular');
  fs.mkdirSync(circularStagedPath, { recursive: true });
  fs.writeFileSync(path.join(circularStagedPath, 'manifest.json'), JSON.stringify(circularManifest, null, 2));
  fs.writeFileSync(path.join(circularStagedPath, 'index.ts'), `export class Extension {}`);

  const scanCircular = await securityScanner.scanPackage(circularManifest, circularStagedPath);
  assert(scanCircular.status === 'REJECTED' && scanCircular.dependencyIssues.some(i => i.includes('Circular')), 'Rejected package with self-circular dependency');

  // Revoked dependency
  const revokedManifest: any = {
    id: 'com.sec.revoked',
    name: 'Revoked Dependency Plugin',
    version: '1.0.0',
    vendor: 'Security Expert',
    entry: 'index.ts',
    minimumEAOSVersion: '2.0.0',
    permissions: [],
    dependencies: {
      'malicious-logger': '2.1.0'
    }
  };

  const revokedStagedPath = path.join(testStagingDir, 'com.sec.revoked');
  fs.mkdirSync(revokedStagedPath, { recursive: true });
  fs.writeFileSync(path.join(revokedStagedPath, 'manifest.json'), JSON.stringify(revokedManifest, null, 2));
  fs.writeFileSync(path.join(revokedStagedPath, 'index.ts'), `export class Extension {}`);

  const scanRevoked = await securityScanner.scanPackage(revokedManifest, revokedStagedPath);
  assert(scanRevoked.status === 'REJECTED' && scanRevoked.dependencyIssues.some(i => i.includes('revoked')), 'Rejected package with compromised/revoked dependency');


  console.log('\n--- 4. End-to-End Rejection in Installer Flow ---');

  // Let's seed the catalog with an unsafe entry
  const unsafeCatalogId = 'com.eaos.unsafe.catalog';
  const unsafeManifestForCatalog = {
    id: unsafeCatalogId,
    name: 'Dangerous Extension',
    version: '1.0.0',
    vendor: 'Security Expert',
    entry: 'index.ts',
    minimumEAOSVersion: '2.0.0',
    permissions: ['fs:/etc/shadow'], // Violates permissions
    events: [],
    healthChecks: [],
    dependencies: {},
    compatibility: '*',
  };

  const signInfo = PackageSigner.signPackage(
    unsafeCatalogId,
    '1.0.0',
    'checksum123',
    privateKey
  );

  catalog.registerPackage(
    {
      metadata: {
        packageName: unsafeCatalogId,
        publisher: 'Security Expert Ltd',
        license: 'MIT',
        checksum: 'checksum123'
      },
      manifest: unsafeManifestForCatalog
    },
    { amount: 0, currency: 'USD', billingModel: 'free' },
    'Utilities',
    'available',
    { email: 'support@security.com', website: 'https://security.com', verified: true }
  );

  // Execute installer
  let installerError = '';
  try {
    await installer.installAndActivate(
      unsafeCatalogId,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      testPublisherId
    );
  } catch (err: any) {
    installerError = err.message;
  }

  assert(
    installerError.includes('Security Scanning Rejection'),
    'Installer threw explicit security exception and blocked staging commit: ' + installerError
  );

  const installedRecord = installer.getInstallationRecord(unsafeCatalogId);
  const targetInstallPath = path.join(testInstalledDir, unsafeCatalogId);
  assert(!fs.existsSync(targetInstallPath), 'Ensured no production target files exist on disk for rejected security packages.');
  assert(installedRecord !== undefined && installedRecord?.status === 'FAILED', 'Ensured installation record status is set to FAILED for safety rejections.');


  console.log(`\n=== Test Results: Passed: ${passed}, Failed: ${failed} ===`);
  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSecurityTests().catch(err => {
  console.error('Unhandled security test failure:', err);
  process.exit(1);
});
