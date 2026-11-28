/**
 * @file github-service.ts
 * @description API service Layer for GitHub. Interacts with the GitHub REST API.
 * JUJUR: tanpa kredensial asli (PAT), fetchRepoMetadata MENOLAK
 * (ConnectorNotConfiguredError) — tidak ada lagi metrik karangan Math.random.
 * Pemetaan lama yang salah juga diperbaiki: `commits` dulu diisi `repo.size`
 * (ukuran repo dalam KB, bukan jumlah commit!), `pullRequests`/`issues` dulu
 * sama-sama diisi `open_issues_count`, dan `workflowsSuccessRate` dulu
 * hardcode 98.5. Sekarang semuanya dihitung dari endpoint GitHub yang nyata:
 * commits & PR dari header Link (total halaman), issues = open_issues_count
 * dikurangi PR terbuka, success rate dari /actions/runs.
 */

import { GitHubCredentials, GitHubRawData } from "./github-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError } from "../core/connector-errors";

export class GitHubService {
  private cache = new LocalCache<GitHubRawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  private buildHeaders(creds: GitHubCredentials): Record<string, string> {
    const headers: Record<string, string> = {
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": "Executive-Dashboard-Applet"
    };
    const token = creds.personalAccessToken || process.env.GITHUB_TOKEN;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  private async fetchJson(url: string, headers: Record<string, string>): Promise<any> {
    const res = await fetchWithTimeout(url, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }
    return res.json();
  }

  /**
   * Hitung total item sebuah koleksi GitHub secara jujur: minta 1 item per
   * halaman, lalu baca nomor halaman terakhir dari header Link. Tanpa header
   * Link berarti hanya ada 0-1 item (panjang array yang dikembalikan).
   */
  private async fetchTotalCount(url: string, headers: Record<string, string>): Promise<number> {
    const sep = url.includes("?") ? "&" : "?";
    const res = await fetchWithTimeout(`${url}${sep}per_page=1`, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }
    const link = res.headers.get("link") || "";
    const lastPage = link.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
    if (lastPage) {
      return parseInt(lastPage[1], 10);
    }
    const arr = await res.json();
    return Array.isArray(arr) ? arr.length : 0;
  }

  public async fetchRepoMetadata(creds: GitHubCredentials): Promise<GitHubRawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "github-enterprise",
        creds.missingCredentials ?? ["GITHUB_OWNER", "GITHUB_REPO", "GITHUB_PAT (atau GITHUB_TOKEN)"],
      );
    }

    const cacheKey = `github_metadata_${creds.owner}_${creds.repo}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("GitHub API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      // Real queries for GitHub
      try {
        const headers = this.buildHeaders(creds);
        const base = `https://api.github.com/repos/${creds.owner}/${creds.repo}`;

        const repoData = await this.fetchJson(base, headers);
        const commits = await this.fetchTotalCount(`${base}/commits`, headers);
        const pullRequests = await this.fetchTotalCount(`${base}/pulls?state=all`, headers);
        const openPullRequests = await this.fetchTotalCount(`${base}/pulls?state=open`, headers);
        // open_issues_count GitHub = issue terbuka + PR terbuka; kurangi PR terbuka.
        const issues = Math.max(0, (Number(repoData.open_issues_count) || 0) - openPullRequests);

        // Workflow success rate dari runs yang benar-benar ada.
        // Actions nonaktif (404) atau belum ada run = 0 run teramati -> 0.
        let workflowsSuccessRate = 0;
        const runsRes = await fetchWithTimeout(`${base}/actions/runs?per_page=100`, { headers });
        if (runsRes.ok) {
          const runsData = await runsRes.json();
          const runs: any[] = Array.isArray(runsData.workflow_runs) ? runsData.workflow_runs : [];
          if (runs.length > 0) {
            const succeeded = runs.filter((r) => r.conclusion === "success").length;
            workflowsSuccessRate = parseFloat(((succeeded / runs.length) * 100).toFixed(1));
          }
        } else if (runsRes.status !== 404) {
          throw new Error(`GitHub API error: ${runsRes.status} ${runsRes.statusText}`);
        }

        const raw: GitHubRawData = {
          commits,
          pullRequests,
          issues,
          workflowsSuccessRate,
          timestamp: new Date().toISOString(),
        };
        this.cache.set(cacheKey, raw, 10000);
        return raw;
      } catch (err: any) {
        throw new Error(`Failed to query GitHub Data API: ${err.message}`);
      }
    });
  }
}
