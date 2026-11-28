import crypto from 'crypto';

export class PackageSigner {
  /**
   * Calculates a deterministic SHA-256 package digest based on its identity, version, and artifact checksum.
   */
  public static calculatePackageDigest(packageId: string, version: string, checksum: string): string {
    if (!packageId || !version || !checksum) {
      throw new Error('Package Signer Error: packageId, version, and checksum are required to calculate digest');
    }

    const canonicalPayload = JSON.stringify({
      packageId,
      version,
      checksum
    });

    return crypto.createHash('sha256').update(canonicalPayload).digest('hex');
  }

  /**
   * Signs a package with a PEM-formatted private key, producing a real cryptographic signature.
   */
  public static signPackage(
    packageId: string,
    version: string,
    checksum: string,
    privateKeyPem: string
  ): { signature: string; digest: string; timestamp: string } {
    if (!privateKeyPem || !privateKeyPem.trim()) {
      throw new Error('Package Signer Error: privateKeyPem is required to sign package');
    }

    const timestamp = new Date().toISOString();
    const digest = this.calculatePackageDigest(packageId, version, checksum);

    // Combine digest and timestamp to prevent replay attacks
    const dataToSign = `${digest}:${timestamp}`;

    const signer = crypto.createSign('SHA256');
    signer.update(dataToSign);
    const signature = signer.sign(privateKeyPem, 'base64');

    return {
      signature,
      digest,
      timestamp
    };
  }
}
