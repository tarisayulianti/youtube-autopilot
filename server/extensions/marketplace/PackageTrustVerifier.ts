import { PublisherTrustRegistry } from './PublisherTrustRegistry';
import { PackageSigner } from './PackageSigner';
import { PackageSignatureVerifier } from './PackageSignatureVerifier';

export interface VerificationResult {
  isValid: boolean;
  status: 'valid' | 'invalid_signature' | 'invalid_digest' | 'unknown_publisher' | 'untrusted_publisher' | 'revoked_publisher' | 'malformed_signature';
  details: string;
  publisherId: string;
  timestamp: string;
}

export class PackageTrustVerifier {
  /**
   * Evaluates the absolute trust status and cryptographic validity of a package.
   * Signature verification ALWAYS fails closed at any failure stage.
   */
  public static verifyPackage(
    packageId: string,
    version: string,
    checksum: string,
    publisherId: string,
    signature: string,
    digest: string,
    timestamp: string
  ): VerificationResult {
    const registry = PublisherTrustRegistry.getInstance();
    const resultTimestamp = new Date().toISOString();

    // 1. Guard against basic malformed parameters
    if (!packageId || !version || !checksum || !publisherId || !signature || !digest || !timestamp) {
      return {
        isValid: false,
        status: 'malformed_signature',
        details: 'Package Verification Rejected: Mising or malformed signature parameters',
        publisherId: publisherId || 'unknown',
        timestamp: resultTimestamp
      };
    }

    // 2. Look up publisher trust status
    const publisher = registry.getPublisher(publisherId);
    if (!publisher) {
      return {
        isValid: false,
        status: 'unknown_publisher',
        details: `Package Verification Rejected: Publisher "${publisherId}" is not registered in the system trust database`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    if (publisher.trustStatus === 'untrusted') {
      return {
        isValid: false,
        status: 'untrusted_publisher',
        details: `Package Verification Rejected: Publisher "${publisherId}" exists but is flagged as untrusted`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    if (publisher.trustStatus === 'revoked') {
      return {
        isValid: false,
        status: 'revoked_publisher',
        details: `Package Verification Rejected: Publisher "${publisherId}" trust certificate was revoked. Reason: ${publisher.revocationReason || 'No reason specified'}`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    // 3. Verify digest match to protect against tampered payloads
    let recalculatedDigest: string;
    try {
      recalculatedDigest = PackageSigner.calculatePackageDigest(packageId, version, checksum);
    } catch (err: any) {
      return {
        isValid: false,
        status: 'invalid_digest',
        details: `Package Verification Rejected: Failed to compute package digest: ${err.message}`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    if (recalculatedDigest !== digest) {
      return {
        isValid: false,
        status: 'invalid_digest',
        details: `Package Verification Rejected: Package digest mismatch. Computed: ${recalculatedDigest}, Provided: ${digest}`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    // 4. Verify mathematical cryptographic signature with the publisher's registered public key
    const isSignatureValid = PackageSignatureVerifier.verifySignature(
      signature,
      digest,
      timestamp,
      publisher.publicKey
    );

    if (!isSignatureValid) {
      return {
        isValid: false,
        status: 'invalid_signature',
        details: `Package Verification Rejected: Cryptographic signature is mathematically invalid for publisher "${publisherId}"`,
        publisherId,
        timestamp: resultTimestamp
      };
    }

    // Passed all validation stages successfully
    return {
      isValid: true,
      status: 'valid',
      details: `Package verification passed. Publisher: "${publisher.name}" (${publisherId}) is trusted and verified.`,
      publisherId,
      timestamp: resultTimestamp
    };
  }
}
