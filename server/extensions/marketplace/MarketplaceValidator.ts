import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { ExtensionManifest } from '../types';
import { ExtensionManifestValidator } from '../sdk/ExtensionManifest';

export interface MarketplacePackage {
  metadata: {
    packageName: string;
    publisher: string;
    license: string;
    checksum: string;
  };
  manifest: any;
}

export class MarketplaceValidator {
  
  /**
   * Validates metadata structure.
   */
  public static validatePackageMetadata(pkg: any): void {
    if (!pkg || !pkg.metadata) {
      throw new Error('Invalid package: Missing metadata envelope');
    }

    const { packageName, publisher, license, checksum } = pkg.metadata;
    
    if (!packageName || typeof packageName !== 'string') {
      throw new Error('Package Validation Failure: metadata.packageName must be a non-empty string');
    }
    if (!publisher || typeof publisher !== 'string') {
      throw new Error('Package Validation Failure: metadata.publisher must be a non-empty string');
    }
    if (!license || typeof license !== 'string') {
      throw new Error('Package Validation Failure: metadata.license must be a non-empty string');
    }
    if (!checksum || typeof checksum !== 'string') {
      throw new Error('Package Validation Failure: metadata.checksum must be a non-empty string');
    }
  }

  /**
   * Performs SHA-256 checksum integrity verification.
   */
  public static validateIntegrity(content: string | Buffer, expectedChecksum: string): boolean {
    const hash = crypto.createHash('sha256');
    hash.update(content);
    const calculated = hash.digest('hex');
    
    if (calculated !== expectedChecksum) {
      throw new Error(`Integrity Check Failed: Checksum mismatch. Expected "${expectedChecksum}" but computed "${calculated}"`);
    }
    return true;
  }

  /**
   * Validates the complete package, including manifest and dependency chains.
   */
  public static validatePackage(pkg: MarketplacePackage, currentEAOSVersion: string): ExtensionManifest {
    this.validatePackageMetadata(pkg);
    
    // Validate embedded manifest
    const manifest = ExtensionManifestValidator.validate(pkg.manifest);
    
    // Validate EAOS Compatibility
    if (!ExtensionManifestValidator.isCompatibleWith(manifest, currentEAOSVersion)) {
      throw new Error(`Compatibility Rejection: Package requires EAOS >= ${manifest.minimumEAOSVersion}. Current version is ${currentEAOSVersion}`);
    }

    return manifest;
  }

  /**
   * Checks post-installation correctness by verifying the directory has a manifest.json
   * and that the entrypoint file exists.
   */
  public static validateInstallation(installedPath: string): boolean {
    if (!fs.existsSync(installedPath)) {
      throw new Error(`Installation Validation Failed: Target folder "${installedPath}" does not exist`);
    }

    const manifestPath = path.join(installedPath, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      throw new Error('Installation Validation Failed: manifest.json is missing in target folder');
    }

    try {
      const content = fs.readFileSync(manifestPath, 'utf-8');
      const manifest = JSON.parse(content);
      const entryPath = path.join(installedPath, manifest.entry);
      
      // Since entry point might be compiled, check if any entry file exists
      if (!fs.existsSync(entryPath)) {
        throw new Error(`Installation Validation Failed: Entry file "${manifest.entry}" declared in manifest does not exist at "${entryPath}"`);
      }
    } catch (err: any) {
      throw new Error(`Installation Verification Error: ${err.message}`);
    }

    return true;
  }
}
