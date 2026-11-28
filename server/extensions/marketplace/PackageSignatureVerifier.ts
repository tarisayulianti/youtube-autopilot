import crypto from 'crypto';

export class PackageSignatureVerifier {
  /**
   * Mathematically verifies a cryptographic signature against a package digest, timestamp, and a public key.
   */
  public static verifySignature(
    signature: string,
    digest: string,
    timestamp: string,
    publicKeyPem: string
  ): boolean {
    try {
      if (!signature || !digest || !timestamp || !publicKeyPem) {
        return false;
      }

      const dataToVerify = `${digest}:${timestamp}`;

      const verifier = crypto.createVerify('SHA256');
      verifier.update(dataToVerify);

      return verifier.verify(publicKeyPem, signature, 'base64');
    } catch (err: any) {
      // Close security boundary: any cryptographic parsing or format error fails closed
      return false;
    }
  }
}
