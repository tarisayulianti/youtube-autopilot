import * as fs from 'fs';
import * as path from 'path';
import { getDB, saveDB } from '../../db';
import { ExtensionLoader } from '../loader/ExtensionLoader';
import { MarketplaceCatalog, CatalogEntry } from './MarketplaceCatalog';
import { PublisherTrustRegistry } from './PublisherTrustRegistry';
import { PackageTrustVerifier } from './PackageTrustVerifier';
import { ExtensionManifestValidator } from '../sdk/ExtensionManifest';
import { MarketplaceValidator, MarketplacePackage } from './MarketplaceValidator';
import { ExtensionRollbackManager, RollbackTransaction } from './ExtensionRollbackManager';
import { PackageSecurityScanner } from './PackageSecurityScanner';
import { IExtension, ExtensionManifest, ExtensionLifecycleState, IExtensionContext, ExtensionHealthStatus, ExtensionConfiguration } from '../types';

// Concrete fallback class conforming to IExtension
export class BaseExtension implements IExtension {
  public manifest: ExtensionManifest;
  public context: IExtensionContext | null = null;
  public state: ExtensionLifecycleState = ExtensionLifecycleState.UNINSTALLED;

  constructor(manifest: ExtensionManifest) {
    this.manifest = manifest;
  }

  public async install(): Promise<void> {
    this.state = ExtensionLifecycleState.INSTALLED;
  }

  public async uninstall(): Promise<void> {
    this.state = ExtensionLifecycleState.UNINSTALLED;
  }

  public async configure(config: ExtensionConfiguration): Promise<void> {
    this.state = ExtensionLifecycleState.CONFIGURED;
  }

  public async enable(): Promise<void> {
    this.state = ExtensionLifecycleState.ENABLED;
  }

  public async disable(): Promise<void> {
    this.state = ExtensionLifecycleState.DISABLED;
  }

  public async reload(): Promise<void> {
    // No-op
  }

  public async shutdown(): Promise<void> {
    // No-op
  }

  public getStatus(): ExtensionLifecycleState {
    return this.state;
  }

  public async getHealth(): Promise<ExtensionHealthStatus> {
    return {
      status: 'healthy',
      lastChecked: new Date().toISOString()
    };
  }
}

export type InstallationState =
  | 'DISCOVERED'
  | 'VALIDATING'
  | 'STAGED'
  | 'INSTALLING'
  | 'INSTALLED'
  | 'ACTIVATING'
  | 'ACTIVE'
  | 'FAILED'
  | 'ROLLING_BACK'
  | 'ROLLED_BACK'
  | 'UNINSTALLED';

export interface InstallationMetadata {
  packageId: string;
  name: string;
  version: string;
  status: InstallationState;
  publisherId: string;
  installedPath: string;
  stagedPath?: string;
  checksum: string;
  installedAt?: string;
  updatedAt: string;
  manifest: any;
  error?: string;
}

export class ExtensionInstaller {
  private static instance: ExtensionInstaller | null = null;
  private useDbPersistence = true;
  private currentEAOSVersion = '2.0.0';
  
  // Designate folders under workspace root for security sandbox
  private baseExtensionsDir = path.resolve(process.cwd(), 'data/marketplace_installed');
  private baseStagingDir = path.resolve(process.cwd(), 'data/marketplace_staging');

  // In-memory support for clean testing
  private inMemoryInstallations: Map<string, InstallationMetadata> = new Map();
  public inMemoryHistory: any[] = [];

  private constructor() {}

  public static getInstance(): ExtensionInstaller {
    if (!ExtensionInstaller.instance) {
      ExtensionInstaller.instance = new ExtensionInstaller();
    }
    return ExtensionInstaller.instance;
  }

  public initialize(
    useDbPersistence: boolean = true,
    currentEAOSVersion: string = '2.0.0',
    customExtensionsDir?: string,
    customStagingDir?: string
  ): void {
    this.useDbPersistence = useDbPersistence;
    this.currentEAOSVersion = currentEAOSVersion;
    
    if (customExtensionsDir) {
      this.baseExtensionsDir = path.resolve(customExtensionsDir);
    }
    if (customStagingDir) {
      this.baseStagingDir = path.resolve(customStagingDir);
    }

    // Ensure safe base sandbox directories exist
    if (!fs.existsSync(this.baseExtensionsDir)) {
      fs.mkdirSync(this.baseExtensionsDir, { recursive: true });
    }
    if (!fs.existsSync(this.baseStagingDir)) {
      fs.mkdirSync(this.baseStagingDir, { recursive: true });
    }
  }

  public clear(): void {
    this.inMemoryInstallations.clear();
    this.inMemoryHistory = [];
  }

  /**
   * Helper to ensure no directory path traversal is allowed outside of designated root directory.
   */
  private ensureInsideDirectory(targetPath: string, baseDir: string): void {
    const resolvedTarget = path.resolve(targetPath);
    const resolvedBase = path.resolve(baseDir);
    if (!resolvedTarget.startsWith(resolvedBase)) {
      throw new Error(`Path Traversal Rejection: Access attempt outside authorized boundaries. Target: "${targetPath}" is outside base directory: "${baseDir}"`);
    }
  }

  /**
   * Safe check for state transition logic.
   */
  private validateStateTransition(current: InstallationState, next: InstallationState): void {
    const allowedTransitions: Record<InstallationState, InstallationState[]> = {
      DISCOVERED: ['VALIDATING', 'FAILED'],
      VALIDATING: ['STAGED', 'FAILED'],
      STAGED: ['INSTALLING', 'FAILED', 'UNINSTALLED'],
      INSTALLING: ['INSTALLED', 'FAILED', 'ROLLING_BACK'],
      INSTALLED: ['ACTIVATING', 'UNINSTALLED', 'FAILED'],
      ACTIVATING: ['ACTIVE', 'FAILED', 'ROLLING_BACK'],
      ACTIVE: ['UNINSTALLED', 'FAILED'],
      FAILED: ['ROLLING_BACK', 'ROLLED_BACK'],
      ROLLING_BACK: ['ROLLED_BACK'],
      ROLLED_BACK: ['VALIDATING', 'STAGED', 'UNINSTALLED'],
      UNINSTALLED: ['VALIDATING', 'DISCOVERED']
    };

    const allowed = allowedTransitions[current] || [];
    if (!allowed.includes(next)) {
      throw new Error(`Invalid State Transition: Cannot move installation state from "${current}" to "${next}"`);
    }
  }

  /**
   * Discovers a registered package from the Marketplace Catalog.
   */
  public discoverPackage(packageId: string): CatalogEntry {
    const entry = MarketplaceCatalog.getInstance().getEntry(packageId);
    if (!entry) {
      throw new Error(`Package Discovery Failure: Package "${packageId}" was not found in the catalog`);
    }
    return entry;
  }

  /**
   * Stages a package in an isolated directory and validates all components before installation.
   */
  public async stagePackage(
    catalogEntry: CatalogEntry,
    signature: string,
    digest: string,
    timestamp: string,
    publisherId: string
  ): Promise<string> {
    const packageId = catalogEntry.packageId;
    const version = catalogEntry.version;
    const checksum = catalogEntry.checksum;

    console.log(`[ExtensionInstaller] Staging package "${packageId}" (v${version})`);

    // 1. Path Safety & Staging directory creation
    const packageStagingPath = path.join(this.baseStagingDir, packageId);
    this.ensureInsideDirectory(packageStagingPath, this.baseStagingDir);

    if (fs.existsSync(packageStagingPath)) {
      fs.rmSync(packageStagingPath, { recursive: true, force: true });
    }
    fs.mkdirSync(packageStagingPath, { recursive: true });

    // Simulate placing files in staging directory (creating manifest.json and mock entrypoint)
    const manifestPath = path.join(packageStagingPath, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(catalogEntry.manifest, null, 2), 'utf-8');

    const entryFile = catalogEntry.manifest.entry || 'index.ts';
    const entryFilePath = path.join(packageStagingPath, entryFile);
    // Ensure no path traversal in entry file path
    this.ensureInsideDirectory(entryFilePath, packageStagingPath);

    fs.writeFileSync(
      entryFilePath,
      `// Auto-generated entry point for ${packageId}\nexport class ExtensionClass {}`,
      'utf-8'
    );

    // 2. Run validations on staged package
    // Catalog integrity & manifest schemas
    ExtensionManifestValidator.validate(catalogEntry.manifest);

    // EAOS compatibility
    if (!ExtensionManifestValidator.isCompatibleWith(catalogEntry.manifest, this.currentEAOSVersion)) {
      throw new Error(`Compatibility Rejection: Package "${packageId}" is incompatible with current EAOS version ${this.currentEAOSVersion}. Requires minimum: ${catalogEntry.manifest.minimumEAOSVersion}`);
    }

    // Publisher Trust & Cryptographic Signatures
    const trustResult = PackageTrustVerifier.verifyPackage(
      packageId,
      version,
      checksum,
      publisherId,
      signature,
      digest,
      timestamp
    );

    if (!trustResult.isValid) {
      // Clean up on validation failure
      fs.rmSync(packageStagingPath, { recursive: true, force: true });
      throw new Error(`Trust Verification Rejection: ${trustResult.details}`);
    }

    // Dependency & Circular Dependency resolution
    this.resolveAndValidateDependencies(catalogEntry.manifest);

    console.log(`[ExtensionInstaller] Staging completed successfully for "${packageId}". Status: STAGED`);
    return packageStagingPath;
  }

  /**
   * Atomic package installer with transaction-aware rollback capability.
   */
  public async installAndActivate(
    packageId: string,
    signature: string,
    digest: string,
    timestamp: string,
    publisherId: string,
    options?: { simulatePostInstallFailure?: boolean; simulateActivationFailure?: boolean }
  ): Promise<InstallationMetadata> {
    const catalogEntry = this.discoverPackage(packageId);
    
    // Setup initial rollback transaction tracking state
    const previousRecord = this.getInstallationRecord(packageId);
    let previousBackupPath: string | undefined;

    if (previousRecord && previousRecord.status === 'ACTIVE') {
      // Backup previous installed files
      previousBackupPath = path.join(this.baseStagingDir, `${packageId}_backup_${previousRecord.version}`);
      if (fs.existsSync(previousBackupPath)) {
        fs.rmSync(previousBackupPath, { recursive: true, force: true });
      }
      if (fs.existsSync(previousRecord.installedPath)) {
        fs.mkdirSync(previousBackupPath, { recursive: true });
        fs.cpSync(previousRecord.installedPath, previousBackupPath, { recursive: true });
      }
    }

    const targetInstallPath = path.join(this.baseExtensionsDir, packageId);
    this.ensureInsideDirectory(targetInstallPath, this.baseExtensionsDir);

    const rollbackTx: RollbackTransaction = {
      packageId,
      failedVersion: catalogEntry.version,
      previousVersion: previousRecord?.version,
      previousStatus: previousRecord?.status,
      previousManifest: previousRecord?.manifest,
      previousInstalledPath: previousRecord?.installedPath,
      backupPath: previousBackupPath,
      targetPath: targetInstallPath,
      stagingPath: path.join(this.baseStagingDir, packageId)
    };

    let currentState: InstallationState = 'DISCOVERED';

    try {
      // 1. Stage and Validate
      this.validateStateTransition(currentState, 'VALIDATING');
      currentState = 'VALIDATING';

      const stagedPath = await this.stagePackage(catalogEntry, signature, digest, timestamp, publisherId);

      this.validateStateTransition(currentState, 'STAGED');
      currentState = 'STAGED';

      // Run Security Scan on staged package before committing installation state
      const scanResult = await PackageSecurityScanner.getInstance().scanPackage(catalogEntry.manifest, stagedPath);
      if (scanResult.status === 'REJECTED') {
        // Stop installation immediately & clean up staging folder
        if (fs.existsSync(stagedPath)) {
          fs.rmSync(stagedPath, { recursive: true, force: true });
        }
        throw new Error(`Security Scanning Rejection: Package fails safety requirements. Details: ${scanResult.overallReason}`);
      }

      // 2. Begin Staged Installation
      this.validateStateTransition(currentState, 'INSTALLING');
      currentState = 'INSTALLING';

      // Record state
      this.saveInstallationRecord({
        packageId,
        name: catalogEntry.name,
        version: catalogEntry.version,
        status: 'INSTALLING',
        publisherId,
        installedPath: targetInstallPath,
        stagedPath,
        checksum: catalogEntry.checksum,
        updatedAt: new Date().toISOString(),
        manifest: catalogEntry.manifest
      });

      // Transactional copy from staging to production folder
      if (fs.existsSync(targetInstallPath)) {
        fs.rmSync(targetInstallPath, { recursive: true, force: true });
      }
      fs.mkdirSync(targetInstallPath, { recursive: true });
      fs.cpSync(stagedPath, targetInstallPath, { recursive: true });

      // Post-Install Validations
      MarketplaceValidator.validateInstallation(targetInstallPath);

      if (options?.simulatePostInstallFailure) {
        throw new Error('Simulation of Post-Install Failure triggered');
      }

      this.validateStateTransition(currentState, 'INSTALLED');
      currentState = 'INSTALLED';

      // 3. Activation Process
      this.validateStateTransition(currentState, 'ACTIVATING');
      currentState = 'ACTIVATING';

      this.saveInstallationRecord({
        packageId,
        name: catalogEntry.name,
        version: catalogEntry.version,
        status: 'ACTIVATING',
        publisherId,
        installedPath: targetInstallPath,
        stagedPath,
        checksum: catalogEntry.checksum,
        updatedAt: new Date().toISOString(),
        manifest: catalogEntry.manifest
      });

      // Load programmatically into ExtensionLoader
      const loader = ExtensionLoader.getInstance();
      if (loader.getExtension(packageId)) {
        await loader.unloadExtension(packageId);
      }

      // If constructor is not registered, dynamically register our safe fallback BaseExtension
      if (!(loader as any).constructors?.has(packageId)) {
        loader.registerConstructor(packageId, BaseExtension);
      }

      await loader.loadProgrammaticExtension(catalogEntry.manifest);

      const loadedInstance = loader.getExtension(packageId);
      if (!loadedInstance) {
        throw new Error('Failed to retrieve loaded extension instance after loader registration');
      }

      // Enable the extension inside the runtime
      await loadedInstance.enable();

      if (options?.simulateActivationFailure) {
        throw new Error('Simulation of Activation Failure triggered');
      }

      this.validateStateTransition(currentState, 'ACTIVE');
      currentState = 'ACTIVE';

      // Complete metadata
      const finalMetadata = this.saveInstallationRecord({
        packageId,
        name: catalogEntry.name,
        version: catalogEntry.version,
        status: 'ACTIVE',
        publisherId,
        installedPath: targetInstallPath,
        checksum: catalogEntry.checksum,
        installedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        manifest: catalogEntry.manifest
      });

      // Cleanup staging
      if (fs.existsSync(stagedPath)) {
        fs.rmSync(stagedPath, { recursive: true, force: true });
      }

      // Record Successful Installation Audit Event
      this.logHistory('package.installed', packageId, catalogEntry.version, `Successfully installed and activated "${catalogEntry.name}" (v${catalogEntry.version})`);

      return finalMetadata;
    } catch (err: any) {
      console.error(`[ExtensionInstaller] Transaction failed for package "${packageId}": ${err.message}`);
      
      // Update local tracking state
      this.validateStateTransition(currentState, 'FAILED');
      currentState = 'FAILED';

      this.saveInstallationRecord({
        packageId,
        name: catalogEntry.name,
        version: catalogEntry.version,
        status: 'FAILED',
        publisherId,
        installedPath: targetInstallPath,
        checksum: catalogEntry.checksum,
        updatedAt: new Date().toISOString(),
        manifest: catalogEntry.manifest,
        error: err.message
      });

      this.logHistory('package.install.failed', packageId, catalogEntry.version, `Package installation transaction failed: ${err.message}`);

      // Invoke atomic transactional rollback
      this.validateStateTransition(currentState, 'ROLLING_BACK');
      currentState = 'ROLLING_BACK';

      const rollbackResult = await ExtensionRollbackManager.getInstance().rollback(rollbackTx, err.message);

      this.validateStateTransition(currentState, 'ROLLED_BACK');
      currentState = 'ROLLED_BACK';

      throw new Error(`Installation Transaction Failed: ${err.message}. Rollback Status: ${rollbackResult.details}`);
    }
  }

  /**
   * Safely uninstalls an active/installed package.
   */
  public async uninstallPackage(packageId: string): Promise<boolean> {
    const record = this.getInstallationRecord(packageId);
    if (!record) {
      throw new Error(`Uninstall Failure: Package "${packageId}" is not currently installed`);
    }

    // Safe transition validation
    this.validateStateTransition(record.status, 'UNINSTALLED');

    console.log(`[ExtensionInstaller] Uninstalling package "${packageId}"`);

    try {
      const loader = ExtensionLoader.getInstance();
      
      // 1. Active packages must be gracefully disabled first
      const loadedExt = loader.getExtension(packageId);
      if (loadedExt) {
        if (loadedExt.state === ExtensionLifecycleState.ENABLED) {
          await loadedExt.disable();
        }
        await loader.unloadExtension(packageId);
      }

      // 2. Remove files from designated filesystem boundaries
      const installPath = record.installedPath;
      if (fs.existsSync(installPath)) {
        this.ensureInsideDirectory(installPath, this.baseExtensionsDir);
        fs.rmSync(installPath, { recursive: true, force: true });
      }

      // 3. Remove metadata registry entry
      this.deleteInstallationRecord(packageId);

      this.logHistory('package.uninstalled', packageId, record.version, `Successfully uninstalled package "${record.name}"`);
      console.log(`[ExtensionInstaller] Package "${packageId}" uninstalled successfully.`);
      return true;
    } catch (err: any) {
      console.error(`[ExtensionInstaller] Failed to uninstall package "${packageId}": ${err.message}`);
      // Failed uninstall triggers recovery by trying to ensure it is unloaded
      try {
        await ExtensionLoader.getInstance().unloadExtension(packageId);
      } catch {}
      throw new Error(`Uninstall Failure: ${err.message}`);
    }
  }

  /**
   * Resolves and checks dependency chains for circular dependencies.
   */
  private resolveAndValidateDependencies(manifest: ExtensionManifest): void {
    const loader = ExtensionLoader.getInstance();
    
    // Build a mock list of all currently loaded manifests + this new manifest
    const currentManifests = loader.getLoadedExtensions().map(e => e.manifest);
    
    // Add our package manifest if it isn't already present in loading orders
    if (!currentManifests.some(m => m.id === manifest.id)) {
      currentManifests.push(manifest);
    }

    try {
      // Re-use core loader dependency resolution to check circular structures and missing keys
      loader.resolveDependencyOrder(currentManifests);
    } catch (err: any) {
      if (err.message.includes('Circular dependency')) {
        throw new Error(`Circular Dependency Rejection: ${err.message}`);
      } else if (err.message.includes('Missing dependency')) {
        throw new Error(`Missing Dependency Rejection: ${err.message}`);
      } else {
        throw err;
      }
    }
  }

  /**
   * Gets stored installation record.
   */
  public getInstallationRecord(packageId: string): InstallationMetadata | undefined {
    if (!this.useDbPersistence) {
      return this.inMemoryInstallations.get(packageId);
    }
    const db = getDB();
    if (db.marketplaceInstallations && Array.isArray(db.marketplaceInstallations)) {
      return db.marketplaceInstallations.find((r: any) => r.packageId === packageId);
    }
    return undefined;
  }

  /**
   * Saves installation record.
   */
  public saveInstallationRecord(record: InstallationMetadata): InstallationMetadata {
    if (!this.useDbPersistence) {
      this.inMemoryInstallations.set(record.packageId, record);
      return record;
    }
    const db = getDB();
    if (!db.marketplaceInstallations) {
      db.marketplaceInstallations = [];
    }
    const index = db.marketplaceInstallations.findIndex((r: any) => r.packageId === record.packageId);
    if (index !== -1) {
      db.marketplaceInstallations[index] = record;
    } else {
      db.marketplaceInstallations.push(record);
    }
    saveDB(db);
    return record;
  }

  /**
   * Deletes installation record.
   */
  public deleteInstallationRecord(packageId: string): void {
    if (!this.useDbPersistence) {
      this.inMemoryInstallations.delete(packageId);
    } else {
      const db = getDB();
      if (db.marketplaceInstallations) {
        db.marketplaceInstallations = db.marketplaceInstallations.filter((r: any) => r.packageId !== packageId);
        saveDB(db);
      }
    }
  }

  /**
   * Writes historic records to audit history.
   */
  public logHistory(action: string, packageId: string, version: string, details: string): void {
    if (!this.useDbPersistence) {
      this.inMemoryHistory.push({
        timestamp: new Date().toISOString(),
        action,
        packageId,
        version,
        details,
        performedBy: 'system_admin'
      });
      return;
    }
    try {
      const db = getDB();
      if (!db.marketplaceInstallationHistory) {
        db.marketplaceInstallationHistory = [];
      }
      db.marketplaceInstallationHistory.push({
        timestamp: new Date().toISOString(),
        action,
        packageId,
        version,
        details,
        performedBy: 'system_admin'
      });
      saveDB(db);
    } catch (err: any) {
      console.error('[ExtensionInstaller] Failed to record audit log:', err.message);
    }
  }
}
