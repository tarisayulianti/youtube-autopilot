import * as fs from 'fs';
import * as path from 'path';
import crypto from 'crypto';
import { getDB, saveDB } from '../../../db';
import { ExtensionLoader } from '../../loader/ExtensionLoader';
import { MarketplaceCatalog } from '../MarketplaceCatalog';
import { PublisherTrustRegistry } from '../PublisherTrustRegistry';
import { PackageSigner } from '../PackageSigner';
import { PackageTrustVerifier } from '../PackageTrustVerifier';
import { ExtensionInstaller, BaseExtension, InstallationMetadata } from '../ExtensionInstaller';
import { ExtensionRollbackManager, RollbackTransaction } from '../ExtensionRollbackManager';

async function runInstallerTests() {
  console.log('=== EAOS Secure Extension Installer & Rollback Test Suite ===');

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

  // Setup sandbox folders
  const testInstalledDir = path.resolve(process.cwd(), 'data/test_marketplace_installed');
  const testStagingDir = path.resolve(process.cwd(), 'data/test_marketplace_staging');

  // Ensure fresh sandbox
  if (fs.existsSync(testInstalledDir)) {
    fs.rmSync(testInstalledDir, { recursive: true, force: true });
  }
  if (fs.existsSync(testStagingDir)) {
    fs.rmSync(testStagingDir, { recursive: true, force: true });
  }

  // 1. Initialize all sub-modules
  const catalog = MarketplaceCatalog.getInstance();
  catalog.initialize(false, '2.0.0'); // In-memory

  const trustRegistry = PublisherTrustRegistry.getInstance();
  trustRegistry.initialize(false); // In-memory
  trustRegistry.clear();

  const installer = ExtensionInstaller.getInstance();
  installer.initialize(false, '2.0.0', testInstalledDir, testStagingDir);

  const rollbackManager = ExtensionRollbackManager.getInstance();
  rollbackManager.initialize(false);

  const loader = ExtensionLoader.getInstance();
  loader.clear();

  // Generate standard signing key
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });

  const publisherId = 'com.enterprise.plugins';
  trustRegistry.registerPublisher(publisherId, 'Enterprise Plugins', publicKey, 'trusted', 'verified');

  // Define standard test packages
  const validManifest = {
    id: 'com.enterprise.plugin.logger',
    name: 'Enterprise Logger Extension',
    version: '1.0.0',
    vendor: 'Enterprise Plugins',
    description: 'System-wide secure log shipping.',
    entry: 'logger.ts',
    permissions: [],
    events: [],
    healthChecks: [],
    dependencies: {},
    compatibility: '*',
    minimumEAOSVersion: '2.0.0'
  };

  const validPkg = {
    metadata: {
      packageName: 'com.enterprise.plugin.logger',
      publisher: 'Enterprise Plugins',
      license: 'MIT',
      checksum: '64-character-checksum-hex-string-for-valid-package-signing-verification'
    },
    manifest: validManifest
  };

  // Pre-register validPkg in catalog so it can be discovered
  const catalogEntry = catalog.registerPackage(
    validPkg,
    { amount: 0, currency: 'USD', billingModel: 'free' },
    'Utilities',
    'available',
    { email: 'support@enterprise.com', website: 'https://enterprise.com', verified: true }
  );

  // Sign package to get signature, digest, and timestamp
  const signInfo = PackageSigner.signPackage(
    validManifest.id,
    validManifest.version,
    validPkg.metadata.checksum,
    privateKey
  );

  // Test Case 1: Successful Staging
  try {
    const stagedPath = await installer.stagePackage(
      catalogEntry,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      publisherId
    );
    assert(fs.existsSync(stagedPath), '14. Package successfully staged in sandbox directory');
    assert(fs.existsSync(path.join(stagedPath, 'manifest.json')), 'Staged folder has manifest.json');
    assert(fs.existsSync(path.join(stagedPath, 'logger.ts')), 'Staged folder has entrypoint file');
  } catch (err: any) {
    assert(false, `Staging failed: ${err.message}`);
  }

  // Test Case 2: Valid Installation, Activation, and History Logs
  try {
    const meta = await installer.installAndActivate(
      validManifest.id,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      publisherId
    );
    assert(meta.status === 'ACTIVE', '1. Package successfully installed and activated');
    assert(fs.existsSync(meta.installedPath), '15. Target files deployed to authorized location');
    
    const loadedExt = loader.getExtension(validManifest.id);
    assert(loadedExt !== null, '16. Loaded extension instance exists in runtime Loader');
    assert(loadedExt?.state === 'ENABLED', 'Extension activated and loaded inside registry');
  } catch (err: any) {
    assert(false, `Installation failed: ${err.message}`);
  }

  // Test Case 3: Unknown Package Rejection
  try {
    await installer.installAndActivate(
      'com.nonexistent.package',
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      publisherId
    );
    assert(false, 'Should fail to install unknown package');
  } catch (err: any) {
    assert(err.message.includes('not found in the catalog'), '2. Unknown package rejected');
  }

  // Test Case 4: Invalid Manifest Rejection
  try {
    const brokenManifest = {
      id: 'com.broken.pkg',
      version: '1.0.0'
      // missing mandatory fields name, vendor, entry, permissions
    };
    const brokenCatalogEntry = {
      ...catalogEntry,
      packageId: 'com.broken.pkg',
      manifest: brokenManifest
    };
    // Sign it
    const brokenSign = PackageSigner.signPackage('com.broken.pkg', '1.0.0', 'checksum', privateKey);

    await installer.stagePackage(
      brokenCatalogEntry as any,
      brokenSign.signature,
      brokenSign.digest,
      brokenSign.timestamp,
      publisherId
    );
    assert(false, 'Should reject malformed manifest during staging');
  } catch (err: any) {
    assert(err.message.toLowerCase().includes('validation failed'), '3. Malformed manifest rejected');
  }

  // Test Case 5: Unknown Publisher Rejection
  try {
    await installer.stagePackage(
      catalogEntry,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      'com.unregistered.pub'
    );
    assert(false, 'Should reject unknown publisher');
  } catch (err: any) {
    assert(err.message.includes('not registered'), '4. Unknown publisher rejected');
  }

  // Test Case 6: Untrusted Publisher Rejection
  try {
    trustRegistry.registerPublisher('com.untrusted.pub', 'Untrusted', publicKey, 'untrusted', 'unverified');
    await installer.stagePackage(
      catalogEntry,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      'com.untrusted.pub'
    );
    assert(false, 'Should reject untrusted publisher');
  } catch (err: any) {
    assert(err.message.includes('flagged as untrusted'), '5. Untrusted publisher rejected');
  }

  // Test Case 7: Revoked Publisher Rejection
  try {
    trustRegistry.registerPublisher('com.revoked.pub', 'Revoked', publicKey, 'revoked', 'verified');
    await installer.stagePackage(
      catalogEntry,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      'com.revoked.pub'
    );
    assert(false, 'Should reject revoked publisher');
  } catch (err: any) {
    assert(err.message.includes('certificate was revoked'), '6. Revoked publisher rejected');
  }

  // Test Case 8: Invalid Signature Rejection
  try {
    await installer.stagePackage(
      catalogEntry,
      'completely-invalid-base64-signature-string',
      signInfo.digest,
      signInfo.timestamp,
      publisherId
    );
    assert(false, 'Should reject mathematically invalid signature');
  } catch (err: any) {
    assert(err.message.includes('invalid for publisher'), '7. Invalid signature rejected');
  }

  // Test Case 9: Digest Mismatch Rejection
  try {
    await installer.stagePackage(
      catalogEntry,
      signInfo.signature,
      'different-mismatched-digest-hash-value-string',
      signInfo.timestamp,
      publisherId
    );
    assert(false, 'Should reject mismatched digest');
  } catch (err: any) {
    assert(err.message.includes('digest mismatch') || err.message.includes('mismatch'), '8. Digest mismatch rejected');
  }

  // Test Case 10: Incompatible EAOS Version Rejection
  try {
    const incompatibleManifest = {
      ...validManifest,
      id: 'com.enterprise.plugin.future',
      minimumEAOSVersion: '9.0.0' // higher than 2.0.0
    };
    const incompatibleEntry = {
      ...catalogEntry,
      packageId: 'com.enterprise.plugin.future',
      manifest: incompatibleManifest
    };
    const incompatibleSign = PackageSigner.signPackage(
      incompatibleManifest.id,
      incompatibleManifest.version,
      catalogEntry.checksum,
      privateKey
    );

    await installer.stagePackage(
      incompatibleEntry,
      incompatibleSign.signature,
      incompatibleSign.digest,
      incompatibleSign.timestamp,
      publisherId
    );
    assert(false, 'Should reject incompatible EAOS version');
  } catch (err: any) {
    assert(err.message.includes('Compatibility Rejection') || err.message.includes('incompatible'), '9. Incompatible EAOS version rejected');
  }

  // Test Case 11: Missing Dependency Rejection
  try {
    const dependentManifest = {
      ...validManifest,
      id: 'com.enterprise.plugin.dependent',
      dependencies: { 'com.missing.dependency': '1.0.0' }
    };
    const dependentEntry = {
      ...catalogEntry,
      packageId: 'com.enterprise.plugin.dependent',
      manifest: dependentManifest
    };
    const dependentSign = PackageSigner.signPackage(
      dependentManifest.id,
      dependentManifest.version,
      catalogEntry.checksum,
      privateKey
    );

    await installer.stagePackage(
      dependentEntry,
      dependentSign.signature,
      dependentSign.digest,
      dependentSign.timestamp,
      publisherId
    );
    assert(false, 'Should reject package with missing dependencies');
  } catch (err: any) {
    assert(err.message.includes('Missing dependency') || err.message.includes('Missing Dependency'), '10. Missing dependency rejected');
  }

  // Test Case 12: Circular Dependency Rejection
  try {
    // Add two extensions forming circular dependencies to loader to verify rejection
    // Let's mockloader with a dummy extension that depends on validManifest, but validManifest has no deps
    // We can simulate circular dependency validation by validating a manifest that has a circular chain with itself
    const circularManifest = {
      ...validManifest,
      id: 'com.enterprise.plugin.circular',
      dependencies: { 'com.enterprise.plugin.circular': '1.0.0' }
    };
    const circularEntry = {
      ...catalogEntry,
      packageId: 'com.enterprise.plugin.circular',
      manifest: circularManifest
    };
    const circularSign = PackageSigner.signPackage(
      circularManifest.id,
      circularManifest.version,
      catalogEntry.checksum,
      privateKey
    );

    await installer.stagePackage(
      circularEntry,
      circularSign.signature,
      circularSign.digest,
      circularSign.timestamp,
      publisherId
    );
    assert(false, 'Should reject circular dependency structure');
  } catch (err: any) {
    assert(err.message.includes('Circular dependency') || err.message.includes('Circular Dependency'), '11. Circular dependency rejected');
  }

  // Test Case 13: Path Traversal Rejection
  try {
    const traversalManifest = {
      ...validManifest,
      id: 'com.enterprise.plugin.traversal',
      entry: '../../unauthorized_file.ts' // attempt to traverse out of folder
    };
    const traversalEntry = {
      ...catalogEntry,
      packageId: 'com.enterprise.plugin.traversal',
      manifest: traversalManifest
    };
    const traversalSign = PackageSigner.signPackage(
      traversalManifest.id,
      traversalManifest.version,
      catalogEntry.checksum,
      privateKey
    );

    await installer.stagePackage(
      traversalEntry,
      traversalSign.signature,
      traversalSign.digest,
      traversalSign.timestamp,
      publisherId
    );
    assert(false, 'Should reject path traversal inside entry file parameter');
  } catch (err: any) {
    assert(err.message.includes('Path Traversal Rejection') || err.message.includes('outside boundaries'), '12. Path traversal rejected');
  }

  // Test Case 14: Unauthorized Filesystem Target Rejection
  try {
    // We pass a bad installation directory path to initialize that targets outside process directory or similar
    const badInstaller = ExtensionInstaller.getInstance();
    // Simulate by manually calling the private helper on target directory
    (badInstaller as any).ensureInsideDirectory('/etc/passwd', testInstalledDir);
    assert(false, 'Should reject target outside allowed base dir');
  } catch (err: any) {
    assert(err.message.includes('Path Traversal Rejection') || err.message.includes('Access attempt outside authorized boundaries'), '13. Unauthorized filesystem target rejected');
  }

  // Test Case 15: Failed Installation and Automatic Rollback
  try {
    loader.clear();
    // Prepare a package to trigger a failure during post-install validation
    const failManifest = {
      id: 'com.enterprise.plugin.fail',
      name: 'Failing Extension',
      version: '1.0.0',
      vendor: 'Enterprise Plugins',
      description: 'Will fail after post install validation.',
      entry: 'missing_entry_file.ts', // Will trigger validation error because this file does not exist in code
      permissions: [],
      events: [],
      healthChecks: [],
      dependencies: {},
      compatibility: '*',
      minimumEAOSVersion: '2.0.0'
    };
    const failPkg = {
      metadata: {
        packageName: 'com.enterprise.plugin.fail',
        publisher: 'Enterprise Plugins',
        license: 'MIT',
        checksum: 'checksum'
      },
      manifest: failManifest
    };
    const failEntry = catalog.registerPackage(
      failPkg,
      { amount: 0, currency: 'USD', billingModel: 'free' },
      'Utilities',
      'available'
    );
    const failSign = PackageSigner.signPackage(failManifest.id, failManifest.version, failPkg.metadata.checksum, privateKey);

    await installer.installAndActivate(
      failManifest.id,
      failSign.signature,
      failSign.digest,
      failSign.timestamp,
      publisherId,
      { simulatePostInstallFailure: true }
    );
    assert(false, 'Failing installation should have thrown error');
  } catch (err: any) {
    assert(err.message.includes('Installation Transaction Failed'), '17. Failed installation transaction intercepted');
    assert(err.message.includes('Rollback Status: Rollback completed successfully'), '18. Automatic rollback triggered and executed successfully');

    // Verify cleanup
    const targetPath = path.join(testInstalledDir, 'com.enterprise.plugin.fail');
    assert(!fs.existsSync(targetPath), '19. Partial artifacts completely cleaned up from target directory');
  }

  // Test Case 16: Rollback Idempotency
  try {
    const dummyTx: RollbackTransaction = {
      packageId: 'com.dummy.pkg',
      failedVersion: '1.0.0',
      targetPath: path.join(testInstalledDir, 'com.dummy.pkg'),
      stagingPath: path.join(testStagingDir, 'com.dummy.pkg')
    };

    // Run rollback once
    await rollbackManager.rollback(dummyTx, 'First attempt');
    // Run rollback second time
    const secondResult = await rollbackManager.rollback(dummyTx, 'Second attempt');
    assert(secondResult.success === true, '21. Rollback operation is fully idempotent and succeeds on multiple runs');
  } catch (err: any) {
    assert(false, `Idempotency test failed: ${err.message}`);
  }

  // Test Case 17: Successful Uninstall
  try {
    // Reinstall com.enterprise.plugin.logger first
    loader.clear();
    await installer.installAndActivate(
      validManifest.id,
      signInfo.signature,
      signInfo.digest,
      signInfo.timestamp,
      publisherId
    );

    const uninstalled = await installer.uninstallPackage(validManifest.id);
    assert(uninstalled === true, '22. Package successfully uninstalled');
    assert(!fs.existsSync(path.join(testInstalledDir, validManifest.id)), 'Uninstall removed target directories');
    assert(loader.getExtension(validManifest.id) === null, '20. Extension registry restoration completed: extension unloaded');
  } catch (err: any) {
    assert(false, `Uninstall test failed: ${err.message}`);
  }

  // Test Case 18: Invalid State Transition Rejection
  try {
    const meta: InstallationMetadata = {
      packageId: 'com.test.state',
      name: 'Test State',
      version: '1.0.0',
      status: 'DISCOVERED',
      publisherId: 'pub',
      installedPath: 'path',
      checksum: 'checksum',
      updatedAt: 'now',
      manifest: {}
    };

    // Try to transit directly from DISCOVERED to INSTALLED (invalid)
    (installer as any).validateStateTransition(meta.status, 'INSTALLED');
    assert(false, 'Should reject invalid state transition');
  } catch (err: any) {
    assert(err.message.includes('Invalid State Transition'), '25. Invalid state transitions rejected');
  }

  // Clean up sandbox
  if (fs.existsSync(testInstalledDir)) {
    fs.rmSync(testInstalledDir, { recursive: true, force: true });
  }
  if (fs.existsSync(testStagingDir)) {
    fs.rmSync(testStagingDir, { recursive: true, force: true });
  }

  console.log(`\nInstaller results: ${passed} Passed, ${failed} Failed\n`);
  if (failed > 0) process.exit(1);
}

runInstallerTests().catch(err => {
  console.error(err);
  process.exit(1);
});
