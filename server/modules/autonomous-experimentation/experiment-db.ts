import fs from 'fs';
import path from 'path';
import { ExperimentationState, StrategicHypothesis, Experiment, ExperimentWatchdogEvent } from './experiment-types.js';

const __dirname = path.resolve();
const DB_FILE = path.join(__dirname, 'server', 'modules', 'autonomous-experimentation', 'experiment-db.json');

const DEFAULT_STATE: ExperimentationState = {
  hypotheses: [
    {
      id: 'hyp-001',
      title: 'High Contrast Thumbnail Scaling',
      statement: 'If thumbnail contrast is increased by 25% then Click-Through-Rate (CTR) will increase from 4.2% to > 5.0%.',
      originSource: 'Reality Validation',
      priorityScore: 88,
      confidenceScore: 78,
      status: 'Active',
      createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      tags: ['Aesthetic', 'Thumbnail', 'Design']
    },
    {
      id: 'hyp-002',
      title: 'Optimal Evening Publishing Sync',
      statement: 'If publishing frequency shifts 1.5 hours later towards evening prime time, average retention curve improves by 15%.',
      originSource: 'Causal Intelligence',
      priorityScore: 92,
      confidenceScore: 84,
      status: 'Active',
      createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
      tags: ['Distribution', 'PublishingWindow', 'Optimization']
    },
    {
      id: 'hyp-003',
      title: 'Intramural Topic Drift Validation',
      statement: 'If sub-topic diversity metrics exceed 40%, the algorithm increases impression decay, resulting in lower audience retention.',
      originSource: 'Portfolio Governance',
      priorityScore: 75,
      confidenceScore: 68,
      status: 'Backlog',
      createdAt: new Date().toISOString(),
      tags: ['TopicDrift', 'Audience']
    },
    {
      id: 'hyp-004',
      title: 'Interactive Multi-choice Card Anchor',
      statement: 'If dynamic endscreen viewer cards redirect to sequential chapter-links immediately, then user funnel retention lifts by 20%.',
      originSource: 'Autonomous Planner',
      priorityScore: 80,
      confidenceScore: 72,
      status: 'Validated',
      createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
      tags: ['Cards', 'Retention', 'Structure']
    }
  ],
  experiments: [
    {
      id: 'exp-001',
      hypothesisId: 'hyp-001',
      name: 'High Contrast Thumbnail Over-Saturate A/B',
      description: 'Evaluating dynamic high contrast thumbnail overlays among active tech audience segments.',
      status: 'Running',
      targetMetric: 'CTR',
      confidenceTarget: 95,
      currentConfidenceLevel: 94.2,
      budgetLimit: 500.0,
      riskScore: 25,
      variants: [
        { name: 'Control Segment', description: 'Standard thumbnail palette profile', isControl: true, sampleSize: 12500, cumulativeBudgetSpent: 120, currentValue: 4.15 } as any,
        { name: 'Saturation Plus Profile', description: 'Overlay matching custom 25% contrast increment', isControl: false, sampleSize: 12480, cumulativeBudgetSpent: 110, currentValue: 5.22 } as any
      ],
      startedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      liftPercent: 25.7,
      statSignificant: true,
      executionLogs: [
        'Experiment init successfully matched for group partitions.',
        'Registered 24,980 viewer impressions.',
        'Statistical confidence index scaled to 94.2% without deviations.'
      ]
    },
    {
      id: 'exp-002',
      hypothesisId: 'hyp-002',
      name: 'Publishing Shift Late Prime',
      description: 'Shifting the content distribution slot from standard afternoon towards evening peak prime.',
      status: 'Running',
      targetMetric: 'Retention',
      confidenceTarget: 95,
      currentConfidenceLevel: 82.5,
      budgetLimit: 300.0,
      riskScore: 35,
      variants: [
        { name: 'Control window', description: '2:00 PM standard slot', isControl: true, sampleSize: 7500, cumulativeBudgetSpent: 50, currentValue: 35 } as any,
        { name: 'Evening Shift window', description: '5:30 PM prime time slot', isControl: false, sampleSize: 7800, cumulativeBudgetSpent: 55, currentValue: 38 } as any
      ],
      startedAt: new Date(Date.now() - 2 * 24 * 3605 * 1000).toISOString(),
      liftPercent: 8.57,
      statSignificant: false,
      executionLogs: [
        'Initial scheduling updates confirmed.',
        'Acquired current retention graphs across 15,300 views.'
      ]
    },
    {
      id: 'exp-003',
      hypothesisId: 'hyp-004',
      name: 'Sequential Chapter redirection Lift',
      description: 'Injecting customized interactive flow redirectors in the concluding 20 seconds of video items.',
      status: 'Succeeded',
      targetMetric: 'AudienceGrowth',
      confidenceTarget: 95,
      currentConfidenceLevel: 98.1,
      budgetLimit: 400.0,
      riskScore: 12,
      variants: [
        { name: 'Control static outro', description: 'Static subscription card overlay', isControl: true, sampleSize: 18500, cumulativeBudgetSpent: 200, currentValue: 1.2 } as any,
        { name: 'Active Sequential overlay', description: 'Target channel playlist redirector cards', isControl: false, sampleSize: 19100, cumulativeBudgetSpent: 180, currentValue: 1.55 } as any
      ],
      startedAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
      endedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      liftPercent: 29.1,
      statSignificant: true,
      executionLogs: [
        'Launched outreach segments.',
        'Exceeded threshold parameter confidence targets.',
        'Certified lift ratio of +29.1% with complete data convergence.',
        'Experiment marked Succeeded. Promoting hypothesis to Executive Portfolio.'
      ]
    },
    {
      id: 'exp-004',
      hypothesisId: 'hyp-003',
      name: 'Unregulated Sub-channel Multi-Drift Trial',
      description: 'Experimental testing of multi-modal category dispersion to benchmark decay thresholds.',
      status: 'Killed',
      targetMetric: 'ViewerEngagement',
      confidenceTarget: 90,
      currentConfidenceLevel: 45.0,
      budgetLimit: 1000.0,
      riskScore: 85,
      variants: [
        { name: 'Control standard', description: 'Standard high relevance index theme', isControl: true, sampleSize: 1500, cumulativeBudgetSpent: 150, currentValue: 80 } as any,
        { name: 'Variant high drift', description: 'Spamming mixed categories under 12 hours', isControl: false, sampleSize: 1450, cumulativeBudgetSpent: 512, currentValue: 44 } as any
      ],
      startedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      endedAt: new Date().toISOString(),
      killReason: 'Excessive Risk Indicator: System encountered direct CTR collapse (> -45% negative lift). Watchdog alert triggered.',
      liftPercent: -45.0,
      statSignificant: true,
      executionLogs: [
        'Commenced drift trial with 1450 sample slots.',
        'High audience decay alert triggered.',
        'Underperformance index hits threshold limits.',
        'EMERGENCY KILL SWITCH ACTUATED. Halting trial stream to prevent portfolio corruption.'
      ]
    }
  ],
  watchdogEvents: [
    {
      id: 'wde-exp-001',
      timestamp: new Date().toISOString(),
      experimentId: 'exp-004',
      eventType: 'KILL_SWITCH_ACT',
      message: 'Autonomous control activated. Terminated experimental run ID exp-004 due to heavy user engagement collapse.',
      severity: 'high',
      resolved: true
    }
  ],
  categoryQ: {
    safetyScore: 98,
    accuracyScore: 96,
    reliabilityScore: 97,
    isCertified: true
  }
};

let lockedState: ExperimentationState | null = null;

export function getExperimentDB(): ExperimentationState {
  if (lockedState) return lockedState;

  try {
    const parentDir = path.dirname(DB_FILE);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const dbRaw = fs.readFileSync(DB_FILE, 'utf-8');
      lockedState = JSON.parse(dbRaw);
    } else {
      lockedState = { ...DEFAULT_STATE };
      fs.writeFileSync(DB_FILE, JSON.stringify(lockedState, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Error in getExperimentDB:', err);
    lockedState = { ...DEFAULT_STATE };
  }

  return lockedState!;
}

export function saveExperimentDB(state: ExperimentationState): void {
  lockedState = state;
  try {
    const parentDir = path.dirname(DB_FILE);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write Experimentation database:', err);
  }
}
