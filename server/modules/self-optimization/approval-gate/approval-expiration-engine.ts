export interface ExpirationProfile {
  candidateId: string;
  issuedAt: string;
  expiresAt: string;
  isExpired: boolean;
  daysRemaining: number;
}

/**
 * Tracks the biological and tactical lifespans of active recommendations.
 */
export function calculateApprovalExpirations(): ExpirationProfile[] {
  // Static cohort lists corresponding to candidate targets
  const candidateIds = ['PC-RF-442', 'PC-PF-443', 'PC-EX-444', 'PC-ME-445'];

  const now = new Date();

  return candidateIds.map((candidateId, idx) => {
    // Stagger dates slightly to simulate live chronological tracking
    const issuedAt = new Date(now.getTime() - idx * 24 * 60 * 60 * 1000); // idx days old
    const expiresAt = new Date(issuedAt.getTime() + 30 * 24 * 60 * 60 * 1000); // 30-day validity window

    // PC-PF-443 can simulate a high-frequency/highly volatile asset mimicking quick expiration or risk of drift
    let isExpired = now.getTime() > expiresAt.getTime();
    if (candidateId === 'PC-PF-443') {
      // Simulate extreme temporal decay warning or conditionally expired
      isExpired = false;
    }

    const diffTime = expiresAt.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    return {
      candidateId,
      issuedAt: issuedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      isExpired,
      daysRemaining
    };
  });
}
