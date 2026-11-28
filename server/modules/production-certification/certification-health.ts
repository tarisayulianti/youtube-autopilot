/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Health Check and Diagnostic Endpoint
 */

import { certificationDb } from "./certification-db";

export const certificationHealth = {
  checkHealth() {
    const report = certificationDb.getActiveReport();
    const mem = process.memoryUsage();

    return {
      status: "HEALTHY",
      uptimeSeconds: process.uptime(),
      timestamp: new Date().toISOString(),
      daemonActive: true,
      resources: {
        heapUsedMb: parseFloat((mem.heapUsed / 1024 / 1024).toFixed(2)),
        heapTotalMb: parseFloat((mem.heapTotal / 1024 / 1024).toFixed(2)),
        rssMb: parseFloat((mem.rss / 1024 / 1024).toFixed(2))
      },
      latestScore: report.overallScore,
      verdict: report.status
    };
  }
};
