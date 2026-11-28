import { getExperimentDB, saveExperimentDB } from './experiment-db.js';
import { Experiment, MetricType } from './experiment-types.js';

export function designExperimentFromHypothesis(hypothesisId: string): Experiment | null {
  const db = getExperimentDB();
  const index = db.hypotheses.findIndex(h => h.id === hypothesisId);
  if (index === -1) return null;

  const hypothesis = db.hypotheses[index];
  hypothesis.status = 'InDesign';

  // Extract a reliable target metric based on tags or description keywords
  let targetMetric: MetricType = 'CTR';
  if (hypothesis.tags.includes('Retention') || hypothesis.statement.toLowerCase().includes('retention')) {
    targetMetric = 'Retention';
  } else if (hypothesis.tags.includes('Search') || hypothesis.tags.includes('SEO')) {
    targetMetric = 'AudienceGrowth';
  } else if (hypothesis.tags.includes('Revenue') || hypothesis.tags.includes('Earning')) {
    targetMetric = 'CPM';
  }

  const expId = `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newExperiment: Experiment = {
    id: expId,
    hypothesisId: hypothesis.id,
    name: `A/B Trial: ${hypothesis.title}`,
    description: `Empirical validation study of: "${hypothesis.statement}"`,
    status: 'Proposed',
    targetMetric,
    confidenceTarget: 95,
    currentConfidenceLevel: 50.0, // initial
    budgetLimit: 250.0,
    // HONESTY (Worker 8): riskScore dulu diacak 10-50. Tanpa penilaian risiko nyata, null.
    riskScore: null,
    variants: [
      {
        name: 'Control Base',
        description: 'Standard baseline metrics matching standard audience behavior',
        isControl: true,
        sampleSize: 0,
        cumulativeBudgetSpent: 0,
        currentAverageValue: 0
      } as any,
      {
        name: 'Experimental Variant',
        description: `Applied variant shift targeting hypothesis goals`,
        isControl: false,
        sampleSize: 0,
        cumulativeBudgetSpent: 0,
        currentAverageValue: 0
      } as any
    ],
    liftPercent: 0,
    statSignificant: false,
    executionLogs: [
      `Completed simulation design for Hypothesis ID: ${hypothesis.id}`,
      `Selected primary target matrix variable: '${targetMetric}'`,
      `Enforced confidence verification target threshold: 95%`
    ]
  };

  db.experiments.push(newExperiment);
  saveExperimentDB(db);

  return newExperiment;
}
