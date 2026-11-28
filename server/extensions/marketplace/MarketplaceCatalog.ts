import { ExtensionManifest } from '../types';
import { MarketplaceValidator, MarketplacePackage } from './MarketplaceValidator';
import { ExtensionManifestValidator } from '../sdk/ExtensionManifest';
import { getDB, saveDB } from '../../db';

export interface PricingMetadata {
  amount: number;
  currency: string;
  billingModel: 'free' | 'one_time' | 'subscription';
}

export interface CompatibilityMetadata {
  minimumEAOSVersion: string;
  maximumEAOSVersion?: string;
}

export interface PublisherMetadata {
  name: string;
  email: string;
  website?: string;
  verified: boolean;
}

export interface CatalogEntry {
  packageId: string;
  name: string;
  version: string;
  publisher: PublisherMetadata;
  category: string;
  price: PricingMetadata;
  status: 'available' | 'deprecated' | 'coming_soon';
  compatibility: CompatibilityMetadata;
  manifest: any;
  checksum: string;
  downloadUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogAuditLog {
  timestamp: string;
  action: 'register' | 'update' | 'deprecate';
  packageId: string;
  version: string;
  details: string;
  performedBy: string;
}

export class MarketplaceCatalog {
  private static instance: MarketplaceCatalog | null = null;
  private currentEAOSVersion = '2.0.0';
  private useDbPersistence = true;
  private inMemoryEntries: Map<string, CatalogEntry> = new Map();
  private inMemoryAuditLogs: CatalogAuditLog[] = [];

  private constructor() {
    // Private constructor for singleton
  }

  public static getInstance(): MarketplaceCatalog {
    if (!MarketplaceCatalog.instance) {
      MarketplaceCatalog.instance = new MarketplaceCatalog();
    }
    return MarketplaceCatalog.instance;
  }

  /**
   * Initializes the catalog state. Decides whether to persist to app_db.json or keep in-memory.
   */
  public initialize(useDbPersistence: boolean = true, currentEAOSVersion: string = '2.0.0'): void {
    this.useDbPersistence = useDbPersistence;
    this.currentEAOSVersion = currentEAOSVersion;
    this.inMemoryEntries.clear();
    this.inMemoryAuditLogs.length = 0;

    if (this.useDbPersistence) {
      try {
        const db = getDB();
        if (db.marketplaceCatalog && Array.isArray(db.marketplaceCatalog)) {
          for (const entry of db.marketplaceCatalog) {
            this.inMemoryEntries.set(entry.packageId, entry);
          }
        }
        if (db.marketplaceCatalogAuditLogs && Array.isArray(db.marketplaceCatalogAuditLogs)) {
          this.inMemoryAuditLogs = [...db.marketplaceCatalogAuditLogs];
        }
      } catch (err: any) {
        console.error('[MarketplaceCatalog] Failed to load catalog from database, falling back to clean memory state:', err.message);
      }
    }

    // Seed if catalog is empty
    if (this.inMemoryEntries.size === 0) {
      this.seedInitialRecords();
    }
  }

  /**
   * Registers or updates a package in the catalog using a MarketplacePackage.
   */
  public registerPackage(
    pkg: MarketplacePackage,
    price: PricingMetadata,
    category: string,
    status: 'available' | 'deprecated' | 'coming_soon' = 'available',
    publisherMetadata?: Partial<PublisherMetadata>
  ): CatalogEntry {
    // 1. Re-use existing validation logic
    const manifest = MarketplaceValidator.validatePackage(pkg, this.currentEAOSVersion);

    // 2. Extract and format manifest fields
    const packageId = manifest.id;
    const name = manifest.name;
    const version = manifest.version;

    // 3. Create rich metadata structures
    const publisher: PublisherMetadata = {
      name: pkg.metadata.publisher || manifest.vendor || 'Unknown Publisher',
      email: publisherMetadata?.email || 'support@eaos-enterprise.com',
      website: publisherMetadata?.website || 'https://eaos-enterprise.com',
      verified: publisherMetadata?.verified ?? true
    };

    const compatibility: CompatibilityMetadata = {
      minimumEAOSVersion: manifest.minimumEAOSVersion || '2.0.0',
      maximumEAOSVersion: (manifest as any).maximumEAOSVersion
    };

    const existing = this.getEntry(packageId);
    const action = existing ? 'update' : 'register';

    if (existing && existing.version === version) {
      throw new Error(`Catalog Registration Failure: Version ${version} of package ${packageId} is already registered`);
    }

    const now = new Date().toISOString();
    const entry: CatalogEntry = {
      packageId,
      name,
      version,
      publisher,
      category,
      price,
      status,
      compatibility,
      manifest,
      checksum: pkg.metadata.checksum,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    };

    // Store entry
    this.inMemoryEntries.set(packageId, entry);

    // Record audit trace
    this.logAudit({
      timestamp: now,
      action,
      packageId,
      version,
      details: `${action === 'register' ? 'Registered' : 'Updated'} package "${name}" (${packageId}) version ${version}. Price Model: ${price.billingModel}. Status: ${status}`,
      performedBy: 'system_admin'
    });

    this.persist();

    return entry;
  }

  /**
   * Registers a fully structured catalog entry directly (mostly used for seeding or manual admin tools).
   */
  public registerDirectEntry(entry: CatalogEntry): void {
    // Basic structural checks
    if (!entry.packageId) throw new Error('Invalid Entry: packageId is required');
    if (!entry.name) throw new Error('Invalid Entry: name is required');
    if (!entry.version) throw new Error('Invalid Entry: version is required');
    if (!entry.checksum) throw new Error('Invalid Entry: checksum is required');
    if (!entry.manifest) throw new Error('Invalid Entry: manifest is required');

    // Run underlying validator
    ExtensionManifestValidator.validate(entry.manifest);

    const existing = this.getEntry(entry.packageId);
    if (existing && existing.version === entry.version) {
      throw new Error(`Catalog Registration Failure: Version ${entry.version} of package ${entry.packageId} is already registered`);
    }

    this.inMemoryEntries.set(entry.packageId, entry);

    this.logAudit({
      timestamp: new Date().toISOString(),
      action: existing ? 'update' : 'register',
      packageId: entry.packageId,
      version: entry.version,
      details: `Directly registered package "${entry.name}" (${entry.packageId}) version ${entry.version}`,
      performedBy: 'system_admin'
    });

    this.persist();
  }

  /**
   * Retrieves a catalog entry deterministically by its package identifier.
   */
  public getEntry(packageId: string): CatalogEntry | undefined {
    return this.inMemoryEntries.get(packageId);
  }

  /**
   * Retrieves all catalog entries.
   */
  public getEntries(): CatalogEntry[] {
    return Array.from(this.inMemoryEntries.values());
  }

  /**
   * Searches and filters catalog entries by category, publisher, status, and compatibility.
   */
  public searchAndFilter(filters: {
    category?: string;
    publisher?: string;
    status?: string;
    compatibility?: string;
  }): CatalogEntry[] {
    let results = this.getEntries();

    if (filters.category) {
      const catLower = filters.category.toLowerCase();
      results = results.filter(e => e.category.toLowerCase() === catLower);
    }

    if (filters.publisher) {
      const pubLower = filters.publisher.toLowerCase();
      results = results.filter(e => e.publisher.name.toLowerCase().includes(pubLower));
    }

    if (filters.status) {
      const statLower = filters.status.toLowerCase();
      results = results.filter(e => e.status.toLowerCase() === statLower);
    }

    if (filters.compatibility) {
      const versionToCheck = filters.compatibility;
      results = results.filter(e => {
        try {
          return ExtensionManifestValidator.isCompatibleWith(e.manifest, versionToCheck);
        } catch {
          return false;
        }
      });
    }

    return results;
  }

  /**
   * Retrieves read-only audit log coverage.
   */
  public getAuditLogs(): CatalogAuditLog[] {
    return [...this.inMemoryAuditLogs];
  }

  /**
   * Audits the health and integrity of all entries currently in the catalog registry.
   */
  public verifyIntegrity(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (const entry of this.getEntries()) {
      try {
        // Validate each manifest's schema structure
        ExtensionManifestValidator.validate(entry.manifest);

        // Check compatibility requirements
        if (!ExtensionManifestValidator.isCompatibleWith(entry.manifest, this.currentEAOSVersion)) {
          errors.push(`Package "${entry.packageId}" has compatibility issue with current EAOS ${this.currentEAOSVersion}`);
        }

        // Validate basic package identifier parity
        if (entry.packageId !== entry.manifest.id) {
          errors.push(`Package "${entry.packageId}" ID mismatch with manifest ID "${entry.manifest.id}"`);
        }
      } catch (err: any) {
        errors.push(`Package "${entry.packageId}" failed integrity check: ${err.message}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Internal logger for audit history.
   */
  private logAudit(log: CatalogAuditLog): void {
    this.inMemoryAuditLogs.push(log);
  }

  /**
   * Persists the current catalog memory state to db.ts/app_db.json if enabled.
   */
  private persist(): void {
    if (!this.useDbPersistence) return;

    try {
      const db = getDB();
      db.marketplaceCatalog = this.getEntries();
      db.marketplaceCatalogAuditLogs = this.getAuditLogs();
      saveDB(db);
    } catch (err: any) {
      console.error('[MarketplaceCatalog] Persistence failure:', err.message);
    }
  }

  /**
   * Pre-populates standard integration connectors from Phase 21 Batch 1 and Batch 2.
   */
  private seedInitialRecords(): void {
    const defaultSeeds: Array<{
      manifest: any;
      category: string;
      price: PricingMetadata;
    }> = [
      // Batch 1 Connectors
      {
        manifest: {
          id: 'com.eaos.connector.google-workspace',
          name: 'Google Workspace Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Enterprise integration with Gmail, Google Sheets, Docs, and Calendar.',
          entry: 'connector.ts',
          permissions: ['network:googleapis.com', 'secret:GOOGLE_CLIENT_ID'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['google_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Productivity',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.microsoft365',
          name: 'Microsoft 365 Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Secure client wrapper for Microsoft Graph API.',
          entry: 'connector.ts',
          permissions: ['network:login.microsoftonline.com', 'secret:M365_CLIENT_ID'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['m365_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Productivity',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.slack',
          name: 'Slack Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Client connector to Slack Workspace APIs.',
          entry: 'connector.ts',
          permissions: ['network:api.slack.com', 'secret:SLACK_BOT_TOKEN'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['slack_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Communication',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.discord',
          name: 'Discord Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Discord bot API and channel message events.',
          entry: 'connector.ts',
          permissions: ['network:discord.com', 'secret:DISCORD_BOT_TOKEN'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['discord_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Communication',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.telegram',
          name: 'Telegram Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Telegram Bot API integration client.',
          entry: 'connector.ts',
          permissions: ['network:api.telegram.org', 'secret:TELEGRAM_BOT_TOKEN'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['telegram_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Communication',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.whatsapp',
          name: 'WhatsApp Business Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'WhatsApp Cloud API customer chat endpoints.',
          entry: 'connector.ts',
          permissions: ['network:graph.facebook.com', 'secret:WHATSAPP_ACCESS_TOKEN'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['whatsapp_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Communication',
        price: { amount: 29, currency: 'USD', billingModel: 'subscription' }
      },
      // Batch 2 Connectors
      {
        manifest: {
          id: 'com.eaos.connector.stripe',
          name: 'Stripe Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Payments, chargebacks, and checkout portal.',
          entry: 'connector.ts',
          permissions: ['network:api.stripe.com', 'secret:STRIPE_API_KEY'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['stripe_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Payments',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.paypal',
          name: 'PayPal Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'PayPal Merchant Services and webhook handler.',
          entry: 'connector.ts',
          permissions: ['network:api-m.paypal.com', 'secret:PAYPAL_CLIENT_ID'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['paypal_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Payments',
        price: { amount: 0, currency: 'USD', billingModel: 'free' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.square',
          name: 'Square Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Square terminal payments and inventory endpoints.',
          entry: 'connector.ts',
          permissions: ['network:connect.squareup.com', 'secret:SQUARE_ACCESS_TOKEN'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['square_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Payments',
        price: { amount: 19, currency: 'USD', billingModel: 'subscription' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.aws',
          name: 'AWS Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Amazon Web Services S3, SQS, and CloudWatch gateway.',
          entry: 'connector.ts',
          permissions: ['network:amazonaws.com', 'secret:AWS_ACCESS_KEY_ID'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['aws_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Cloud',
        price: { amount: 49, currency: 'USD', billingModel: 'subscription' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.azure',
          name: 'Azure Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Microsoft Azure Blob Storage and Event Hub client.',
          entry: 'connector.ts',
          permissions: ['network:core.windows.net', 'secret:AZURE_STORAGE_CONNECTION_STRING'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['azure_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Cloud',
        price: { amount: 49, currency: 'USD', billingModel: 'subscription' }
      },
      {
        manifest: {
          id: 'com.eaos.connector.gcp',
          name: 'Google Cloud Platform Connector',
          version: '1.0.0',
          vendor: 'EAOS Corp',
          description: 'Google Cloud Storage, Pub/Sub, and Secret Manager pipeline.',
          entry: 'connector.ts',
          permissions: ['network:googleapis.com', 'secret:GCP_CREDENTIALS'],
          events: ['connector.connected', 'connector.disconnected'],
          healthChecks: ['gcp_api_ping'],
          dependencies: {},
          compatibility: '*',
          minimumEAOSVersion: '2.0.0'
        },
        category: 'Cloud',
        price: { amount: 49, currency: 'USD', billingModel: 'subscription' }
      }
    ];

    const now = new Date().toISOString();
    for (const seed of defaultSeeds) {
      const entry: CatalogEntry = {
        packageId: seed.manifest.id,
        name: seed.manifest.name,
        version: seed.manifest.version,
        publisher: {
          name: seed.manifest.vendor,
          email: 'support@eaos-enterprise.com',
          website: 'https://eaos-enterprise.com',
          verified: true
        },
        category: seed.category,
        price: seed.price,
        status: 'available',
        compatibility: {
          minimumEAOSVersion: seed.manifest.minimumEAOSVersion
        },
        manifest: seed.manifest,
        checksum: 'da39a3ee5e6b4b0d3255bfef95601890afd80709', // Placeholder empty hash
        createdAt: now,
        updatedAt: now
      };

      this.inMemoryEntries.set(entry.packageId, entry);
    }

    // Write initial seed audit
    this.logAudit({
      timestamp: now,
      action: 'register',
      packageId: 'system',
      version: '1.0.0',
      details: 'Initialized marketplace catalog with standard seed integrations',
      performedBy: 'system_admin'
    });

    this.persist();
  }
}
