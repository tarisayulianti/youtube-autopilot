/**
 * @file github-normalizer.ts
 * @description Ingestion normalizer converting raw GitHub payloads into clean standardized engineering metrics.
 */

import { GitHubRawData, GitHubNormalizedData } from "./github-types";

export class GitHubNormalizer {
  public static normalize(raw: GitHubRawData): GitHubNormalizedData {
    return {
      commits: Number(raw.commits || 0),
      pullRequests: Number(raw.pullRequests || 0),
      issues: Number(raw.issues || 0),
      workflowsSuccessRate: Number(raw.workflowsSuccessRate || 0),
      timestamp: raw.timestamp || new Date().toISOString(),
    };
  }

  public static validate(data: GitHubNormalizedData): boolean {
    if (isNaN(data.commits) || data.commits < 0) return false;
    if (isNaN(data.pullRequests) || data.pullRequests < 0) return false;
    if (isNaN(data.issues) || data.issues < 0) return false;
    if (isNaN(data.workflowsSuccessRate) || data.workflowsSuccessRate < 0 || data.workflowsSuccessRate > 100) return false;
    return true;
  }
}
