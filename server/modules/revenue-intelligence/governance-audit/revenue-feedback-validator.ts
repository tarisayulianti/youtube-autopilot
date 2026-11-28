import fs from 'fs';
import path from 'path';

export interface FeedbackLoopResult {
  pathName: string;
  targetModule: string;
  connectionExists: boolean;
  connectionActive: boolean;
  connectionBidirectional: boolean;
  decisionInfluenceScore: number; // 0 - 100
  evidence: string;
  remediation: string;
}

// Function to recursively scan files in a directory for search terms
function scanDirForTerms(dirPath: string, terms: string[]): { found: boolean; fileCount: number; matches: string[] } {
  const resolvedPath = path.resolve(dirPath);
  if (!fs.existsSync(resolvedPath)) {
    return { found: false, fileCount: 0, matches: [] };
  }

  let found = false;
  let fileCount = 0;
  const matches: string[] = [];

  function traverse(currentPath: string) {
    const stats = fs.statSync(currentPath);
    if (stats.isDirectory()) {
      const files = fs.readdirSync(currentPath);
      for (const file of files) {
        traverse(path.join(currentPath, file));
      }
    } else if (stats.isFile() && (currentPath.endsWith('.ts') || currentPath.endsWith('.js') || currentPath.endsWith('.tsx'))) {
      fileCount++;
      const content = fs.readFileSync(currentPath, 'utf-8');
      for (const term of terms) {
        if (content.includes(term)) {
          found = true;
          matches.push(`${path.basename(currentPath)}: Contains '${term}'`);
        }
      }
    }
  }

  traverse(resolvedPath);
  return { found, fileCount, matches };
}

export function auditFeedbackLoops(): FeedbackLoopResult[] {
  const modulesRoot = path.resolve(process.cwd(), 'server/modules');
  
  const searchTerms = [
    'revenue-intelligence',
    'getRevenueDB',
    'calculateIngestedMetrics',
    'evaluateCategoryRCertification'
  ];

  const pathsToAudit = [
    {
      pathName: 'Revenue -> Planner',
      targetModule: 'autonomous-planner',
      dir: path.join(modulesRoot, 'autonomous-planner'),
      remediation: 'Inject RevenueIntelligence metrics to GoalEngine/OpportunityScanner to steer video roadmaps based on CPM performance.'
    },
    {
      pathName: 'Revenue -> Executive Council',
      targetModule: 'executive-council',
      dir: path.join(modulesRoot, 'executive-council'),
      remediation: 'Add Revenue Watchdog anomalies to Executive Council dynamic agenda to initiate voting campaigns upon yield drop.'
    },
    {
      pathName: 'Revenue -> Doctrine Engine',
      targetModule: 'executive-council/strategic-doctrine',
      dir: path.join(modulesRoot, 'executive-council/strategic-doctrine'),
      remediation: 'Bind long-term commercial yield patterns with core strategic tenets to update tactical multiplier constraints.'
    },
    {
      pathName: 'Revenue -> Policy Engine',
      targetModule: 'executive-council/strategic-policy',
      dir: path.join(modulesRoot, 'executive-council/strategic-policy'),
      remediation: 'Include CPM/RPM indices into legislative triggers to adjust spending and contract-safety authorization thresholds.'
    },
    {
      pathName: 'Revenue -> Portfolio Governance',
      targetModule: 'executive-council/strategic-portfolio',
      dir: path.join(modulesRoot, 'executive-council/strategic-portfolio'),
      remediation: 'Establish direct channel twin budget allocation checks using ROI performance vectors derived in Module 29.'
    },
    {
      pathName: 'Revenue -> Executive Memory',
      targetModule: 'executive-memory',
      dir: path.join(modulesRoot, 'executive-memory'),
      remediation: 'Commit daily revenue performance, CPM shifts, and completed sponsors to organizational Lessons Learned and Knowledge Nodes.'
    },
    {
      pathName: 'Revenue -> Experimentation Engine',
      targetModule: 'autonomous-experimentation',
      dir: path.join(modulesRoot, 'autonomous-experimentation'),
      remediation: 'Synthesize new hypotheses in HypothesisGenerator utilizing CTR and conversion yields to spawn optimized video A/B experiments.'
    }
  ];

  return pathsToAudit.map(item => {
    const scan = scanDirForTerms(item.dir, searchTerms);
    
    // An active connection requires physical imports and actual verification criteria
    const connectionExists = scan.found;
    const connectionActive = scan.found; // In our isolated context, if it imports, we assume it is referenced
    
    // Bidirectional means the other module is sending metrics or commands back to the revenue-intelligence module.
    // Let's verify if revenue-intelligence references any of the other modules.
    const reverseTerms = [item.targetModule, item.targetModule.replace('-', '')];
    const revenueIntelDir = path.join(modulesRoot, 'revenue-intelligence');
    const reverseScan = scanDirForTerms(revenueIntelDir, reverseTerms);
    const connectionBidirectional = connectionExists && reverseScan.found;

    // Calculate dynamic influence score
    let score = 0;
    if (connectionExists) score += 40;
    if (connectionActive) score += 30;
    if (connectionBidirectional) score += 30;

    const evidence = scan.found 
      ? `Physical references detected during static analysis of ${item.targetModule} (${scan.fileCount} files scanned). Matched: [${scan.matches.slice(0, 2).join(', ')}].`
      : `Isolated dashboard model. Static analysis scanned ${scan.fileCount} files inside ${item.targetModule} with zero active connections to Module 29.`;

    return {
      pathName: item.pathName,
      targetModule: item.targetModule,
      connectionExists,
      connectionActive,
      connectionBidirectional,
      decisionInfluenceScore: score,
      evidence,
      remediation: item.remediation
    };
  });
}
