import { MarketplaceCatalog } from '../MarketplaceCatalog';
import { MarketplaceValidator, MarketplacePackage } from '../MarketplaceValidator';

async function runCatalogTests() {
  console.log('=== EAOS Marketplace Catalog Test Suite ===');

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

  // 1. Initialization
  const catalog = MarketplaceCatalog.getInstance();
  
  // Initialize with in-memory persistence to avoid polluting developer databases during unit tests
  try {
    catalog.initialize(false, '2.0.0');
    assert(catalog.getEntries().length > 0, 'Initial catalog seeds successfully populated');
  } catch (err: any) {
    assert(false, `Initialization failed: ${err.message}`);
  }

  // 2. Valid Catalog Registration
  try {
    const pkg: MarketplacePackage = {
      metadata: {
        packageName: 'com.eaos.connector.analytics-custom',
        publisher: 'EAOS Analytics Labs',
        license: 'MIT',
        checksum: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'
      },
      manifest: {
        id: 'com.eaos.connector.analytics-custom',
        name: 'Custom Analytics Connector',
        version: '2.1.0',
        vendor: 'EAOS Analytics Labs',
        description: 'Advanced custom analytics package.',
        entry: 'index.ts',
        permissions: ['network:api.google.com'],
        events: [],
        healthChecks: [],
        dependencies: {},
        compatibility: '*',
        minimumEAOSVersion: '2.0.0'
      }
    };

    const entry = catalog.registerPackage(
      pkg,
      { amount: 15, currency: 'USD', billingModel: 'subscription' },
      'Analytics',
      'available',
      { email: 'support@analyticslabs.com', website: 'https://analyticslabs.com', verified: true }
    );

    assert(entry.packageId === 'com.eaos.connector.analytics-custom', 'Successfully registered custom package');
    assert(entry.price.amount === 15, 'Price metadata stored correctly');
    assert(entry.publisher.name === 'EAOS Analytics Labs', 'Publisher metadata formatted correctly');
  } catch (err: any) {
    assert(false, `Valid catalog registration failed: ${err.message}`);
  }

  // 3. Duplicate Package Registration Rejection
  try {
    const duplicatePkg: MarketplacePackage = {
      metadata: {
        packageName: 'com.eaos.connector.analytics-custom',
        publisher: 'EAOS Analytics Labs',
        license: 'MIT',
        checksum: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'
      },
      manifest: {
        id: 'com.eaos.connector.analytics-custom',
        name: 'Custom Analytics Connector',
        version: '2.1.0', // Same version
        vendor: 'EAOS Analytics Labs',
        description: 'Advanced custom analytics package.',
        entry: 'index.ts',
        permissions: ['network:api.google.com'],
        events: [],
        healthChecks: [],
        dependencies: {},
        compatibility: '*',
        minimumEAOSVersion: '2.0.0'
      }
    };

    catalog.registerPackage(
      duplicatePkg,
      { amount: 15, currency: 'USD', billingModel: 'subscription' },
      'Analytics'
    );
    assert(false, 'Duplicate package registration of the same version should fail');
  } catch (err: any) {
    assert(err.message.includes('already registered'), 'Duplicate package of the same version rejected correctly');
  }

  // 4. Invalid Manifest Rejection (Handled by ExtensionManifestValidator through MarketplaceValidator)
  try {
    const invalidManifestPkg: MarketplacePackage = {
      metadata: {
        packageName: 'com.eaos.connector.broken',
        publisher: 'EAOS Corp',
        license: 'MIT',
        checksum: 'checksum-string'
      },
      manifest: {
        id: 'com.eaos.connector.broken',
        // missing "name", "version", "entry"
        vendor: 'EAOS Corp',
        minimumEAOSVersion: '2.0.0'
      }
    };

    catalog.registerPackage(
      invalidManifestPkg,
      { amount: 0, currency: 'USD', billingModel: 'free' },
      'Utilities'
    );
    assert(false, 'Invalid manifest package should be rejected');
  } catch (err: any) {
    assert(err.message.toLowerCase().includes('validation failed'), 'Invalid manifest rejected correctly');
  }

  // 5. Invalid Compatibility Rejection
  try {
    const incompatiblePkg: MarketplacePackage = {
      metadata: {
        packageName: 'com.eaos.connector.future',
        publisher: 'EAOS Corp',
        license: 'MIT',
        checksum: 'checksum-string'
      },
      manifest: {
        id: 'com.eaos.connector.future',
        name: 'Future Core Engine',
        version: '1.0.0',
        vendor: 'EAOS Corp',
        entry: 'index.ts',
        permissions: [],
        events: [],
        healthChecks: [],
        dependencies: {},
        compatibility: '*',
        minimumEAOSVersion: '3.0.0' // Exceeds current EAOS version 2.0.0
      }
    };

    catalog.registerPackage(
      incompatiblePkg,
      { amount: 0, currency: 'USD', billingModel: 'free' },
      'Core'
    );
    assert(false, 'Incompatible package should be rejected');
  } catch (err: any) {
    assert(err.message.includes('Compatibility Rejection'), 'Incompatible package requirements rejected correctly');
  }

  // 6. Package Lookup
  const found = catalog.getEntry('com.eaos.connector.stripe');
  assert(found !== undefined, 'Stripe connector package lookup successful');
  assert(found?.category === 'Payments', 'Stripe category maps properly');

  const notFound = catalog.getEntry('com.eaos.connector.nonexistent');
  assert(notFound === undefined, 'Nonexistent package lookup returns undefined');

  // 7. Category Filtering
  const cloudPackages = catalog.searchAndFilter({ category: 'Cloud' });
  assert(cloudPackages.length > 0, 'Category filtering of "Cloud" returned entries');
  assert(cloudPackages.every(e => e.category === 'Cloud'), 'All filtered category matches belong to the targeted category');

  // 8. Publisher Filtering
  const eaosPackages = catalog.searchAndFilter({ publisher: 'EAOS' });
  assert(eaosPackages.length > 0, 'Publisher filtering returns relevant results');

  // 9. Status Filtering
  const availablePackages = catalog.searchAndFilter({ status: 'available' });
  assert(availablePackages.length > 0, 'Status filtering for "available" entries works correctly');

  // 10. Compatibility Filtering
  const compatibleWith20 = catalog.searchAndFilter({ compatibility: '2.0.0' });
  assert(compatibleWith20.length > 0, 'Compatibility filtering successfully identified compatible extensions');

  // 11. Integrity/Read consistency audit
  const integrity = catalog.verifyIntegrity();
  assert(integrity.isValid === true, 'Integrity verification succeeds for clean seeded database');

  const auditLogs = catalog.getAuditLogs();
  assert(auditLogs.length > 0, 'Read-only audit log traces registered correctly');

  console.log(`\nCatalog results: ${passed} Passed, ${failed} Failed\n`);
  if (failed > 0) process.exit(1);
}

runCatalogTests().catch(err => {
  console.error(err);
  process.exit(1);
});
