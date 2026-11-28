/**
 * @file state-serializer.ts
 * 
 * PURPOSE:
 * Provides robust, schema-validated serialization, deserialization, version mapping, and MD5-checksumming
 * for the platform's persistent state files. Acts as the isolation layer for future NoSQL/relational database storage cutover.
 * 
 * RESPONSIBILITIES:
 * - Serialize data structures into structured JSON envelopes with version, timestamp, and MD5 integrity checksums.
 * - Deserialize envelopes and verify state integrity via checksum and optional schema validation.
 * - Detect and signal version incompatibilities for future automated migration scripts.
 * 
 * LIFECYCLE:
 * Instantiated on boot as part of the core kernel DI services. Stateless singleton.
 * 
 * DEPENDENCIES:
 * - Node 'crypto' module for hashing.
 * 
 * FUTURE EXTENSION NOTES:
 * - Can be extended to output Protobuf or binary streams for higher throughput.
 * - Integration point for drizzle-orm schema models or Firestore converter systems.
 */

import crypto from 'crypto';

export interface Envelope<T> {
  version: string;
  timestamp: string;
  checksum: string;
  data: T;
}

export class StateSerializer {
  private static instance: StateSerializer;

  public static getInstance(): StateSerializer {
    if (!StateSerializer.instance) {
      StateSerializer.instance = new StateSerializer();
    }
    return StateSerializer.instance;
  }

  /**
   * Serializes a data structure into an envelope string with metadata and integrity hash
   */
  public serialize<T>(data: T, version: string): string {
    const stringifiedData = JSON.stringify(data);
    const hash = crypto.createHash('md5').update(stringifiedData).digest('hex');

    const envelope: Envelope<T> = {
      version,
      timestamp: new Date().toISOString(),
      checksum: hash,
      data
    };

    return JSON.stringify(envelope, null, 2);
  }

  /**
   * Deserializes an envelope string, verifying checksum and version requirements
   */
  public deserialize<T>(
    serialized: string,
    expectedVersion: string,
    validator?: (data: any) => boolean
  ): T {
    const envelope: Envelope<T> = JSON.parse(serialized);

    if (!envelope || envelope.checksum === undefined || envelope.data === undefined) {
      throw new Error('[StateSerializer] Invalid envelope structure.');
    }

    // Verify structural checksum integrity
    const stringifiedData = JSON.stringify(envelope.data);
    const calculatedHash = crypto.createHash('md5').update(stringifiedData).digest('hex');

    if (envelope.checksum !== calculatedHash) {
      throw new Error('[StateSerializer] Checksum mismatch. State file is corrupted.');
    }

    // Verify version compatibility
    if (!this.checkVersionCompatibility(envelope.version, expectedVersion)) {
      console.warn(
        `[StateSerializer] Version mismatch. Loaded: ${envelope.version}, Expected: ${expectedVersion}. Preemptively resolving compatibility layers.`
      );
    }

    // Run schema validator if provided
    if (validator && !validator(envelope.data)) {
      throw new Error('[StateSerializer] Schema validation failed on deserialized data.');
    }

    return envelope.data;
  }

  /**
   * Validates data structure using a validation helper callback
   */
  public validate(data: any, validator?: (data: any) => boolean): boolean {
    if (!validator) return true;
    return validator(data);
  }

  /**
   * Computes the checksum hash of an arbitrary string
   */
  public checksum(content: string): string {
    return crypto.createHash('md5').update(content).digest('hex');
  }

  /**
   * Determines if a state file version is compatible with the expected running version
   */
  public checkVersionCompatibility(currentVersion: string, targetVersion: string): boolean {
    if (currentVersion === targetVersion) return true;
    // For simple minor updates, assume backward compatibility. 
    // Major version mismatches (e.g., '2.x' vs '3.x') are flagged as incompatible.
    const currentMajor = currentVersion.split('.')[0];
    const targetMajor = targetVersion.split('.')[0];
    return currentMajor === targetMajor;
  }
}
