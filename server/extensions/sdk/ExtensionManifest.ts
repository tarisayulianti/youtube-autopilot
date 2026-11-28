import { ExtensionManifest } from '../types';

export class ExtensionManifestValidator {
  /**
   * Validates a JSON manifest against standard EAOS plugin requirements.
   * Throws an error with details if any rule is violated.
   */
  public static validate(manifest: any): ExtensionManifest {
    if (!manifest) {
      throw new Error('Manifest is null or undefined');
    }

    const errors: string[] = [];

    // 1. Identity & metadata validation
    if (!manifest.id || typeof manifest.id !== 'string') {
      errors.push('Missing or invalid property: id (must be a non-empty string)');
    } else if (!/^[a-z0-9-_.]+$/i.test(manifest.id)) {
      errors.push(`Invalid id character set: "${manifest.id}" (only alphanumeric, dashes, dots, and underscores allowed)`);
    }

    if (!manifest.name || typeof manifest.name !== 'string') {
      errors.push('Missing or invalid property: name (must be a non-empty string)');
    }

    if (!manifest.version || typeof manifest.version !== 'string') {
      errors.push('Missing or invalid property: version (must be a non-empty string)');
    } else if (!/^\d+\.\d+\.\d+(?:-[\w.]+)?$/.test(manifest.version)) {
      errors.push(`Invalid semantic version syntax: "${manifest.version}"`);
    }

    if (!manifest.vendor || typeof manifest.vendor !== 'string') {
      errors.push('Missing or invalid property: vendor (must be a non-empty string)');
    }

    if (!manifest.entry || typeof manifest.entry !== 'string') {
      errors.push('Missing or invalid property: entry (must be a non-empty string referencing the entry file)');
    }

    // 2. Compatibility & platform versions
    if (!manifest.minimumEAOSVersion || typeof manifest.minimumEAOSVersion !== 'string') {
      errors.push('Missing or invalid property: minimumEAOSVersion');
    }

    // 3. Lists and objects validation
    if (manifest.permissions && !Array.isArray(manifest.permissions)) {
      errors.push('Property permissions must be an array of strings');
    }

    if (manifest.events && !Array.isArray(manifest.events)) {
      errors.push('Property events must be an array of strings');
    }

    if (manifest.healthChecks && !Array.isArray(manifest.healthChecks)) {
      errors.push('Property healthChecks must be an array of strings');
    }

    if (manifest.dependencies && (typeof manifest.dependencies !== 'object' || Array.isArray(manifest.dependencies))) {
      errors.push('Property dependencies must be a Record<string, string> object');
    }

    if (errors.length > 0) {
      throw new Error(`Extension manifest validation failed:\n- ${errors.join('\n- ')}`);
    }

    return {
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      vendor: manifest.vendor,
      description: manifest.description || '',
      entry: manifest.entry,
      permissions: manifest.permissions || [],
      events: manifest.events || [],
      healthChecks: manifest.healthChecks || [],
      dependencies: manifest.dependencies || {},
      compatibility: manifest.compatibility || '*',
      minimumEAOSVersion: manifest.minimumEAOSVersion
    };
  }

  /**
   * Helper to verify if the plugin's minimum EAOS requirement is met
   */
  public static isCompatibleWith(manifest: ExtensionManifest, currentEAOSVersion: string): boolean {
    const minParts = manifest.minimumEAOSVersion.split('.').map(Number);
    const currParts = currentEAOSVersion.split('.').map(Number);

    for (let i = 0; i < 3; i++) {
      const minVal = minParts[i] || 0;
      const currVal = currParts[i] || 0;
      if (currVal > minVal) return true;
      if (currVal < minVal) return false;
    }
    return true; // Exactly equal
  }
}
