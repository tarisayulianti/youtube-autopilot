import crypto from 'crypto';
import { PublisherTrustRegistry } from '../PublisherTrustRegistry';
import { PackageSigner } from '../PackageSigner';
import { PackageSignatureVerifier } from '../PackageSignatureVerifier';
import { PackageTrustVerifier } from '../PackageTrustVerifier';

async function runSigningTests() {
  console.log('=== EAOS Cryptographic Package Signing & Publisher Trust Test Suite ===');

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

  // Generate dynamic RSA key pairs for standard testing
  console.log('Generating dynamic RSA keys for test execution...');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });

  const registry = PublisherTrustRegistry.getInstance();
  registry.initialize(false); // In-memory isolate database for tests
  registry.clear(); // Start fresh

  const testPublisherId = 'com.analytics.enterprise';
  const testPackageId = 'com.eaos.extension.analytics';
  const testVersion = '1.2.0';
  const testChecksum = 'a90e32f41b3992b8d1a1b1812903ea72bbcd1923e2b92ba18e7e1a3297a7e3d1';

  // 1. Publisher registration
  try {
    const record = registry.registerPublisher(
      testPublisherId,
      'Enterprise Analytics Inc',
      publicKey,
      'trusted',
      'verified'
    );
    assert(record.publisherId === testPublisherId, 'Successfully registered publisher identity');
    assert(record.publicKey === publicKey, 'Public key matching stored key material');
  } catch (err: any) {
    assert(false, `Publisher registration failed: ${err.message}`);
  }

  // 2. Valid publisher trust state
  const publisher = registry.getPublisher(testPublisherId);
  assert(publisher?.trustStatus === 'trusted', 'Publisher trust status starts as "trusted"');
  assert(publisher?.verificationStatus === 'verified', 'Publisher verification status is "verified"');

  // 3. Package digest generation
  let computedDigest: string = '';
  try {
    computedDigest = PackageSigner.calculatePackageDigest(testPackageId, testVersion, testChecksum);
    assert(computedDigest.length === 64, 'Successfully generated SHA-256 hex package digest (64 chars)');
  } catch (err: any) {
    assert(false, `Digest generation failed: ${err.message}`);
  }

  // 4. Signature generation/representation
  let signedResult: { signature: string; digest: string; timestamp: string } | null = null;
  try {
    signedResult = PackageSigner.signPackage(testPackageId, testVersion, testChecksum, privateKey);
    assert(signedResult !== null, 'Successfully signed package using private key PEM');
    assert(signedResult.digest === computedDigest, 'Signed digest matches computed digest');
    assert(signedResult.signature.length > 0, 'Signature is a non-empty string');
  } catch (err: any) {
    assert(false, `Signature generation failed: ${err.message}`);
  }

  if (!signedResult) {
    console.error('No signed result to proceed with signature tests.');
    process.exit(1);
  }

  // 5. Valid signature verification
  const isSignatureValid = PackageSignatureVerifier.verifySignature(
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp,
    publicKey
  );
  assert(isSignatureValid === true, 'PackageSignatureVerifier validates correct signature with matching public key');

  const trustResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(trustResult.isValid === true, 'PackageTrustVerifier approves trusted signed package');
  assert(trustResult.status === 'valid', 'Trust verification status reports "valid"');

  // 6. Tampered package rejection (changing checksum)
  const tamperedPackageResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    'different-checksum-hash',
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(tamperedPackageResult.isValid === false, 'Rejects tampered package with checksum changes');
  assert(tamperedPackageResult.status === 'invalid_digest', 'Tampered package reports "invalid_digest"');

  // 7. Tampered signature rejection (modifying signature string)
  const corruptSignature = signedResult.signature.slice(0, -4) + 'AAAA';
  const corruptSigResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    corruptSignature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(corruptSigResult.isValid === false, 'Rejects package with modified/tampered signature');
  assert(corruptSigResult.status === 'invalid_signature', 'Corrupt signature reports "invalid_signature"');

  // 8. Unknown publisher rejection
  const unknownPubResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    'com.unknown.publisher',
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(unknownPubResult.isValid === false, 'Rejects signature from unregistered publisher');
  assert(unknownPubResult.status === 'unknown_publisher', 'Unknown publisher reports "unknown_publisher"');

  // 9. Untrusted publisher rejection
  registry.updateTrustStatus(testPublisherId, 'untrusted');
  const untrustedPubResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(untrustedPubResult.isValid === false, 'Rejects signature from publisher explicitly flagged as untrusted');
  assert(untrustedPubResult.status === 'untrusted_publisher', 'Untrusted publisher reports "untrusted_publisher"');

  // 10. Revoked publisher rejection
  registry.updateTrustStatus(testPublisherId, 'revoked', 'Security compromise of publisher private key');
  const revokedPubResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(revokedPubResult.isValid === false, 'Rejects signature from revoked publisher');
  assert(revokedPubResult.status === 'revoked_publisher', 'Revoked publisher reports "revoked_publisher"');
  assert(revokedPubResult.details.includes('Security compromise'), 'Revocation details propagated correctly');

  // 11. Package/version mismatch rejection
  registry.updateTrustStatus(testPublisherId, 'trusted'); // Restore trust for subsequent tests
  const mismatchedVersionResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    '1.3.0-mismatch', // Modified version
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(mismatchedVersionResult.isValid === false, 'Rejects when package details mismatch original signature payload parameters');
  assert(mismatchedVersionResult.status === 'invalid_digest', 'Mismatch reports "invalid_digest"');

  // 12. Malformed signature rejection
  const malformedResult = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    '', // Empty signature
    signedResult.digest,
    signedResult.timestamp
  );
  assert(malformedResult.isValid === false, 'Rejects malformed empty signature');
  assert(malformedResult.status === 'malformed_signature', 'Empty signature reports "malformed_signature"');

  // 13. Audit event generation
  const auditLogs = registry.getAuditLogs();
  assert(auditLogs.length > 0, 'Audit logs populated successfully');
  const updateLogs = auditLogs.filter(l => l.action === 'publisher.trust.updated');
  assert(updateLogs.length > 0, 'Trust updates correctly recorded in audit trail');

  // 14. Repeat verification determinism
  const detResult1 = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  const detResult2 = PackageTrustVerifier.verifyPackage(
    testPackageId,
    testVersion,
    testChecksum,
    testPublisherId,
    signedResult.signature,
    signedResult.digest,
    signedResult.timestamp
  );
  assert(detResult1.isValid === detResult2.isValid, 'First and second verification checks return identical isValid states');
  assert(detResult1.status === detResult2.status, 'First and second verification checks return identical status fields');

  console.log(`\nSigning results: ${passed} Passed, ${failed} Failed\n`);
  if (failed > 0) process.exit(1);
}

runSigningTests().catch(err => {
  console.error(err);
  process.exit(1);
});
