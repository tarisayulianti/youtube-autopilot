import { getPortfolioDB, savePortfolioDB } from './portfolio-db';
import { PortfolioWatchdogEvent, StrategicInitiative } from './portfolio-types';
import { processAllAllocations } from './allocation-engine';
import { optimizeBudgetDistribution } from './priority-allocation-engine';
import { calculatePortfolioRisk } from './portfolio-risk-engine';
import { processAllPerformances } from './portfolio-performance-engine';
import { calculatePortfolioScores } from './portfolio-score';

/**
 * Audit and execute portfolio watchdog analytics to detect over-allocation, duplicate plans, resource concentrations,
 * and strategic cannibalization. Logs findings as events and returns self-healing actions.
 */
export function runPortfolioWatchdog(): PortfolioWatchdogEvent[] {
  const db = getPortfolioDB();
  const initiatives = db.strategic_portfolios;
  const active = initiatives.filter(i => i.status !== 'RETIRED' && i.status !== 'PAUSED');

  const events: PortfolioWatchdogEvent[] = [];
  const now = Date.now();

  // 1. Check Over-Allocation/Under-allocation
  const totalBudgetWeight = initiatives
    .filter(i => i.status !== 'RETIRED')
    .reduce((sum, s) => sum + s.budgetWeight, 0);

  if (totalBudgetWeight !== 100 && totalBudgetWeight > 0) {
    events.push({
      id: `ev-overallocation-${now}`,
      type: 'OVER_ALLOCATION',
      severity: 'HIGH',
      description: `Active resource allocation sum totals ${totalBudgetWeight}%, which violates the absolute 100% budget optimization metric.`,
      remediationAction: "Invoke the Priority Capital Allocation Engine to align proportional project weights.",
      resolved: false,
      timestamp: now
    });
  }

  // 2. Resource Concentration Check
  const categoryBudgets: Record<string, number> = {};
  active.forEach(s => {
    categoryBudgets[s.category] = (categoryBudgets[s.category] || 0) + s.budgetWeight;
  });

  Object.entries(categoryBudgets).forEach(([category, weight]) => {
    if (weight > 40) {
      events.push({
        id: `ev-concentration-${category}-${now}`,
        type: 'RESOURCE_CONCENTRATION',
        severity: 'MEDIUM',
        description: `Strategic concentration detected in Category [${category}] representing ${weight}% of overall ecosystem funding.`,
        remediationAction: `Redraw budget caps. Limit the maximum funding scale allocated to "${category}" to a 35% safe limit.`,
        resolved: false,
        timestamp: now
      });
    }
  });

  // 3. Duplicate Strategies & Overlap Check
  const seenCategories = new Set<string>();
  active.forEach(s => {
    if (seenCategories.has(s.category)) {
      events.push({
        id: `ev-duplicate-${s.strategyId}-${now}`,
        type: 'DUPLICATE_STRATEGY',
        severity: 'MEDIUM',
        description: `Parallel operational tracks detected in identical Category: "${s.category}". Strategy ID: [${s.strategyId}] overlaps focus.`,
        remediationAction: `Consolidate or merge duplicate tracks under a single director (${s.owner}) to avoid double-spend.`,
        resolved: false,
        timestamp: now
      });
    }
    seenCategories.add(s.category);
  });

  // 4. Strategy Cannibalization & Diminishing Yields
  active.forEach(s => {
    if (s.actualLift < s.expectedLift * 0.5 && s.budgetWeight > 15) {
      events.push({
        id: `ev-cannibal-${s.strategyId}-${now}`,
        type: 'STRATEGY_CANNIBALIZATION',
        severity: 'HIGH',
        description: `Funding leakage on campaign: "${s.name}". High budget allocation (${s.budgetWeight}%) coupled with suboptimal lift yield (${s.actualLift}% actual vs ${s.expectedLift}% expected).`,
        remediationAction: `Trigger automated budget rollback. Reduce strategy status to standard active, and transition surplus funding to top performers.`,
        resolved: false,
        timestamp: now
      });
    }
  });

  // 5. Conflicting Campaigns
  // SEO (Discoverability Focus) versus Short Aggression (Viral Outreach Program) without proper tracking
  const hasSeo = active.some(s => s.category.includes("SEO") || s.category.includes("Discovery"));
  const hasShorts = active.some(s => s.category.includes("Shorts") || s.category.includes("Outreach"));
  if (hasSeo && hasShorts && active.some(s => s.riskScore > 5)) {
    events.push({
      id: `ev-conflict-${now}`,
      type: 'CONFLICTING_CAMPAIGNS',
      severity: 'LOW',
      description: "Aggressive viral Shorts pushing threatens to crowd out evergreen SEO indexing indexing value loops.",
      remediationAction: "Establish safe traffic routing partitions between short-form and high-retained evergreen libraries.",
      resolved: false,
      timestamp: now
    });
  }

  // Fallback / Compliant message
  if (events.length === 0) {
    events.push({
      id: `ev-compliant-${now}`,
      type: 'COMPLIANT_RUN',
      severity: 'LOW',
      description: "Ecosystem portfolio audits indicate zero critical over-allocations, cannibalization metrics, or overlaps.",
      remediationAction: "All parameters operate within autonomic tolerance limits. No intervention necessary.",
      resolved: true,
      timestamp: now
    });
  }

  // Prepend new watchdog events
  db.portfolio_watchdog_events = [...events, ...db.portfolio_watchdog_events].slice(0, 100);
  db.lastWatchdogRun = now;

  savePortfolioDB(db);
  return events;
}
