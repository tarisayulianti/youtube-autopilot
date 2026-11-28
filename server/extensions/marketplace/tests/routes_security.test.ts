import express from 'express';
import http from 'http';
import crypto from 'crypto';
import marketplaceRouter from '../marketplace-routes';
import { MarketplaceCatalog } from '../MarketplaceCatalog';
import { PublisherTrustRegistry } from '../PublisherTrustRegistry';
import { PackageSigner } from '../PackageSigner';
import { ExtensionInstaller } from '../ExtensionInstaller';

async function runRoutesSecurityTests() {
  console.log('=== EAOS Marketplace Routes Installation Security Test Suite ===');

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

  // Set up Express server
  const app = express();
  app.use(express.json());
  app.use('/api/marketplace', marketplaceRouter);

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as any;
  const baseUrl = `http://127.0.0.1:${address.port}/api/marketplace`;

  // Initialize in-memory marketplace components
  const catalog = MarketplaceCatalog.getInstance();
  catalog.initialize(false, '2.0.0');

  const trustRegistry = PublisherTrustRegistry.getInstance();
  trustRegistry.initialize(false);
  trustRegistry.clear();

  const installer = ExtensionInstaller.getInstance();
  installer.initialize(false, '2.0.0');

  // Register a publisher with a valid keypair
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });

  const validPublisherId = 'com.trusted.publisher';
  trustRegistry.registerPublisher(validPublisherId, 'Trusted Publisher', publicKey, 'trusted', 'verified');

  // Register an untrusted publisher
  const untrustedPublisherId = 'com.untrusted.publisher';
  trustRegistry.registerPublisher(untrustedPublisherId, 'Untrusted Publisher', publicKey, 'untrusted', 'unverified');

  // Register a revoked publisher
  const revokedPublisherId = 'com.revoked.publisher';
  trustRegistry.registerPublisher(revokedPublisherId, 'Revoked Publisher', publicKey, 'revoked', 'verified');

  // Create a test package in catalog
  const pkgManifest = {
    id: 'com.test.secure.pkg',
    name: 'Test Secure Package',
    version: '1.0.0',
    vendor: 'Trusted Publisher',
    description: 'Test package for security route audit.',
    entry: 'index.ts',
    permissions: [],
    events: [],
    healthChecks: [],
    dependencies: {},
    compatibility: '*',
    minimumEAOSVersion: '2.0.0'
  };

  const testPackage = {
    metadata: {
      packageName: pkgManifest.id,
      publisher: 'Trusted Publisher',
      license: 'MIT',
      checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    },
    manifest: pkgManifest
  };

  catalog.registerPackage(
    testPackage,
    { amount: 0, currency: 'USD', billingModel: 'free' },
    'Utilities',
    'available'
  );

  // Generate valid signed signature payload
  const validSignedPayload = PackageSigner.signPackage(
    pkgManifest.id,
    pkgManifest.version,
    testPackage.metadata.checksum,
    privateKey
  );

  // Assertion 1: Missing signature -> rejected (400)
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: validPublisherId,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
        // signature missing
      })
    });
    const json = await res.json();
    assert(res.status === 400 && json.success === false, 'Missing signature -> rejected (HTTP 400)');
  } catch (err: any) {
    assert(false, `Missing signature test failed: ${err.message}`);
  }

  // Assertion 2: Missing digest -> rejected (400)
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: validPublisherId,
        signature: validSignedPayload.signature,
        timestamp: validSignedPayload.timestamp
        // digest missing
      })
    });
    const json = await res.json();
    assert(res.status === 400 && json.success === false, 'Missing digest -> rejected (HTTP 400)');
  } catch (err: any) {
    assert(false, `Missing digest test failed: ${err.message}`);
  }

  // Assertion 3: Missing timestamp -> rejected (400)
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: validPublisherId,
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest
        // timestamp missing
      })
    });
    const json = await res.json();
    assert(res.status === 400 && json.success === false, 'Missing timestamp -> rejected (HTTP 400)');
  } catch (err: any) {
    assert(false, `Missing timestamp test failed: ${err.message}`);
  }

  // Assertion 4: Missing publisherId -> rejected (400)
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
        // publisherId missing
      })
    });
    const json = await res.json();
    assert(res.status === 400 && json.success === false, 'Missing publisherId -> rejected (HTTP 400)');
  } catch (err: any) {
    assert(false, `Missing publisherId test failed: ${err.message}`);
  }

  // Assertion 5: Unknown publisher -> rejected
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: 'com.unknown.publisher',
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
      })
    });
    const json = await res.json();
    assert(json.success === false && json.error.message.includes('not registered'), 'Unknown publisher -> rejected');
  } catch (err: any) {
    assert(false, `Unknown publisher test failed: ${err.message}`);
  }

  // Assertion 6: Untrusted publisher -> rejected
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: untrustedPublisherId,
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
      })
    });
    const json = await res.json();
    assert(json.success === false && json.error.message.includes('untrusted'), 'Untrusted publisher -> rejected');
  } catch (err: any) {
    assert(false, `Untrusted publisher test failed: ${err.message}`);
  }

  // Assertion 7: Revoked publisher -> rejected
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: revokedPublisherId,
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
      })
    });
    const json = await res.json();
    assert(json.success === false && json.error.message.includes('revoked'), 'Revoked publisher -> rejected');
  } catch (err: any) {
    assert(false, `Revoked publisher test failed: ${err.message}`);
  }

  // Assertion 8: Invalid signature -> rejected
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: validPublisherId,
        signature: 'invalid_forged_signature_string',
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
      })
    });
    const json = await res.json();
    assert(json.success === false, 'Invalid signature -> rejected');
  } catch (err: any) {
    assert(false, `Invalid signature test failed: ${err.message}`);
  }

  // Assertion 9: Valid pre-registered publisher + valid signature -> accepted
  try {
    const res = await fetch(`${baseUrl}/packages/${pkgManifest.id}/install`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publisherId: validPublisherId,
        signature: validSignedPayload.signature,
        digest: validSignedPayload.digest,
        timestamp: validSignedPayload.timestamp
      })
    });
    const json = await res.json();
    assert(res.status === 200 && json.success === true && json.data.status === 'ACTIVE', 'Valid pre-registered publisher + valid signature -> accepted');
  } catch (err: any) {
    assert(false, `Valid installation test failed: ${err.message}`);
  }

  server.close(() => {
    console.log(`\nRoutes security test results: ${passed} Passed, ${failed} Failed\n`);
    process.exit(failed > 0 ? 1 : 0);
  });
  process.exit(failed > 0 ? 1 : 0);
}

runRoutesSecurityTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
